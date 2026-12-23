import { z } from "zod";
import { donationInputSchema } from "../lib/donation-rules";
import { isCapturedDonation } from "../lib/payment";
import type { DonationRequest, PaymentResult, PaymentStatus } from "../lib/payment";
import { donationEmailKinds, sendDonationEmail, type DonationEmailConfig } from "./donation-email";
import { initialize, remoteStore } from "./donation-store";
import { sqliteLedger, type RecordRow, type Ledger } from "./ledger";
import { sqliteMetaStore, supabaseMetaStore, type MetaStore } from "./meta-store";
import {
  flushMeta,
  makeMetaContext,
  metaEnabled,
  pageMetaSchema,
  paymentMetaEvent,
  queueMeta,
  type MetaConfig,
  type MetaContext,
} from "./meta";
import { metaPagePaths, type MetaBrowserEvent } from "../lib/meta";

type Config = {
  ledger: Ledger;
  key: string;
  secret: string;
  webhook: string;
  dataKey: string;
  origin: string;
  mode: "live" | "test";
  email?: DonationEmailConfig;
  meta?: { store: MetaStore; config: MetaConfig };
  defer?: (task: Promise<unknown>) => void;
};
const orderId = z.string().regex(/^order_[a-zA-Z0-9]{5,64}$/);
const paymentId = z.string().regex(/^pay_[a-zA-Z0-9]{5,64}$/);
const tokenBody = z.object({ token: z.string().uuid() });
const createBody = tokenBody
  .extend({
    donor: donationInputSchema.safeExtend({ dedication: z.string().trim().max(180) }).strict(),
    meta: z.unknown().optional(),
  })
  .strict();
const verifyBody = tokenBody
  .extend({
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
const orderSchema = z.object({
  id: orderId,
  amount: z.number().int(),
  amount_paid: z.number().int(),
  currency: z.string(),
  receipt: z.string(),
  status: z.enum(["created", "attempted", "paid"]),
  notes: z.object({ donation_ref: z.string() }),
});
const paymentSchema = z.object({
  id: paymentId,
  order_id: orderId,
  amount: z.number().int(),
  currency: z.string(),
  status: z.string(),
  captured: z.boolean().nullish(),
  amount_refunded: z.number().optional(),
  created_at: z.number().int().optional(),
  error_reason: z.string().nullish(),
});
type Order = z.infer<typeof orderSchema>;
const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (v) => v.toString(16).padStart(2, "0")).join("");
const unhex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (p) => parseInt(p, 16));
const hash = async (s: string) => hex(await crypto.subtle.digest("SHA-256", encoder.encode(s)));
const hmacKey = (secret: string) =>
  crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
async function validSignature(secret: string, signature: string, data: Uint8Array<ArrayBuffer>) {
  return (
    !!secret &&
    /^[0-9a-f]{64}$/.test(signature) &&
    crypto.subtle.verify("HMAC", await hmacKey(secret), unhex(signature), data)
  );
}
async function protect(config: Config, reference: string, donor: DonationRequest) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey("raw", unhex(config.dataKey), "AES-GCM", false, [
    "encrypt",
  ]);
  const bytes = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(reference) },
    key,
    encoder.encode(JSON.stringify(donor)),
  );
  return hex(iv.buffer) + hex(bytes);
}
async function readDonor(config: Config, row: RecordRow): Promise<DonationRequest> {
  const key = await crypto.subtle.importKey("raw", unhex(config.dataKey), "AES-GCM", false, [
    "decrypt",
  ]);
  const bytes = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: unhex(row.donor.slice(0, 24)),
      additionalData: encoder.encode(row.reference),
    },
    key,
    unhex(row.donor.slice(24)),
  );
  return JSON.parse(new TextDecoder().decode(bytes));
}

class Problem extends Error {
  constructor(
    public code: string,
    public status = 400,
  ) {
    super(code);
  }
}
function check(ok: unknown, code = "mismatch", status = 409): asserts ok {
  if (!ok) throw new Problem(code, status);
}
async function api(c: Config, path: string, body?: unknown) {
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      authorization: "Basic " + btoa(c.key + ":" + c.secret),
      "content-type": "application/json",
    },
    ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Problem("provider", 502);
  return response.json() as Promise<unknown>;
}
async function lookup(c: Config, field: "token_hash" | "order_id" | "reference", value: string) {
  return c.ledger.lookup(field, value, c.mode);
}
async function result(c: Config, row: RecordRow): Promise<PaymentResult> {
  let tracking: MetaBrowserEvent | undefined;
  if (c.meta) {
    try {
      const raw = await c.meta.store.context(row.reference);
      const context = raw ? (JSON.parse(raw) as MetaContext) : undefined;
      if (context && metaPagePaths.has(new URL(context.sourceUrl).pathname)) {
        tracking =
          row.status === "captured" && row.payment_id && row.verified
            ? paymentMetaEvent(
                row.payment_id,
                Number(row.amount),
                Number(row.verified),
                context.test,
              )
            : row.order_id
              ? {
                  eventName: "InitiateCheckout",
                  eventId: "checkout:" + row.reference,
                  eventTime: Math.floor(Number(row.created) / 1000),
                  value: Number(row.amount) / 100,
                  test: context.test,
                }
              : undefined;
        if (tracking && metaEnabled(c.meta.config, tracking.test)) {
          await queueMeta(c.meta.store, context, tracking);
          const delivery = flushMeta(c.meta.store, c.meta.config).catch(() => {
            console.warn("Meta delivery pending");
          });
          if (c.defer) c.defer(delivery);
          else await delivery;
        }
      }
    } catch {
      console.warn("Donation tracking pending");
    }
  }
  const base = {
    reference: row.reference,
    amount: Number(row.amount),
    cause: row.cause,
    status: row.status,
    ...(tracking ? { meta: tracking } : {}),
  };
  if (row.status === "captured" && row.payment_id && row.verified) {
    const donor = await readDonor(c, row);
    return {
      ...base,
      receipt: {
        number: row.reference,
        name: [donor.firstName, donor.lastName].filter(Boolean).join(" "),
        date: new Date(Number(row.verified)).toISOString(),
        paymentId: row.payment_id,
        test: c.mode === "test",
        taxRequested: donor.wants80g,
      },
    };
  }
  return { ...base, ...(row.order_id ? { orderId: row.order_id, key: c.key } : {}) };
}
function validateOrder(order: Order, row: RecordRow) {
  check(
    order.receipt === row.reference &&
      order.notes.donation_ref === row.reference &&
      order.amount === Number(row.amount) &&
      order.currency === "INR" &&
      (!row.order_id || order.id === row.order_id),
  );
}
async function bind(c: Config, row: RecordRow, order: Order) {
  validateOrder(order, row);
  const bound =
    (await c.ledger.bind(row.reference, order.id)) ?? (await lookup(c, "reference", row.reference));
  check(bound?.order_id === order.id);
  return bound;
}
async function reserve(
  c: Config,
  tokenHash: string,
  donor: DonationRequest,
  context?: MetaContext,
) {
  if (!donor.wants80g) {
    delete donor.pan;
    delete donor.address;
  }
  const fingerprint = hex(
    await crypto.subtle.sign(
      "HMAC",
      await hmacKey(c.dataKey),
      encoder.encode(JSON.stringify(donor)),
    ),
  );
  const ref = "ADF-" + crypto.randomUUID().replaceAll("-", "");
  const inserted = await c.ledger.reserve({
    reference: ref,
    token_hash: tokenHash,
    fingerprint,
    mode: c.mode,
    amount: donor.amount * 100,
    cause: donor.cause,
    donor: await protect(c, ref, donor),
    created: Date.now(),
  });
  if (!inserted) {
    const existing = await lookup(c, "token_hash", tokenHash);
    check(existing?.fingerprint === fingerprint, "conflict");
    return reconcile(c, existing);
  }
  const row = inserted;
  if (c.meta && context) {
    try {
      if (await c.meta.store.consent(context.consentId))
        await c.meta.store.saveContext(ref, context.consentId, JSON.stringify(context));
    } catch {
      console.warn("Donation tracking context unavailable");
    }
  }
  const order = orderSchema.parse(
    await api(c, "orders", {
      amount: donor.amount * 100,
      currency: "INR",
      receipt: ref,
      notes: { donation_ref: ref },
    }),
  );
  validateOrder(order, row);
  check(order.status === "created" && order.amount_paid === 0);
  return result(c, await bind(c, row, order));
}

async function sendConfirmationEmails(
  c: Config,
  row: RecordRow,
  state: PaymentResult,
  strict: boolean,
) {
  const receipt = state.receipt;
  if (!receipt || !(c.email && (c.mode === "live" || c.email.testTo))) return;
  try {
    const email = c.email;
    const donor = await readDonor(c, row);
    const deliveries = await Promise.allSettled(
      donationEmailKinds.map(async (kind) => {
        const emailId = `donation-${kind}/${row.reference}`;
        const now = Date.now();
        const until = now + 60_000;
        const claim = await c.ledger.claimEmail(emailId, now, until);
        if (claim === "sent") return;
        if (claim === "busy") throw Error("Donation email in progress");
        const accepted = await sendDonationEmail(email, kind, donor.email, {
          ...state,
          receipt,
        });
        await c.ledger.finishEmail(emailId, until, accepted ? Date.now() : 0);
        if (!accepted) throw Error("Donation email provider rejected request");
      }),
    );
    if (deliveries.some((delivery) => delivery.status === "rejected"))
      throw Error("Donation emails incomplete");
  } catch {
    console.warn("Donation emails pending", row.reference);
    if (strict) throw new Problem("receipt_email", 503);
  }
}

// Only an atomic, paid + captured transition assigns the one receipt for this reference.
async function reconcile(
  c: Config,
  row: RecordRow,
  expectedPayment?: string,
  closed = false,
  notify = true,
  capturedAt?: number,
): Promise<PaymentResult> {
  if (row.status === "captured") {
    check(!expectedPayment || row.payment_id === expectedPayment);
    return result(c, row);
  }
  if (!row.order_id) {
    // A lost create response must never trigger a second provider POST.
    const list = z
      .object({ items: z.array(orderSchema) })
      .parse(await api(c, "orders?receipt=" + encodeURIComponent(row.reference)));
    const matches = list.items.filter((o) => o.receipt === row.reference);
    if (matches.length !== 1) {
      const expired = matches.length === 0 && Date.now() - Number(row.created) > 1800000;
      return { ...(await result(c, row)), status: expired ? "expired" : "pending" };
    }
    row = await bind(c, row, matches[0]!);
  }
  const path = "orders/" + orderId.parse(row.order_id);
  const [rawOrder, rawPayments] = await Promise.all([api(c, path), api(c, path + "/payments")]);
  const order = orderSchema.parse(rawOrder);
  validateOrder(order, row);
  const { items } = z.object({ items: z.array(paymentSchema) }).parse(rawPayments);
  for (const p of items)
    check(p.order_id === row.order_id && p.amount === order.amount && p.currency === "INR");
  const captured = items.find(
    (p) => p.status === "captured" && p.captured === true && !p.amount_refunded,
  );
  if (expectedPayment && captured) check(captured.id === expectedPayment);
  let status: PaymentStatus = "pending";
  if (captured && order.status === "paid" && order.amount_paid === order.amount)
    status = "captured";
  else if (items.some((p) => p.status === "authorized")) status = "authorized";
  else if (expectedPayment && !items.some((p) => p.id === expectedPayment)) status = "pending";
  else if (
    order.status !== "paid" &&
    !order.amount_paid &&
    items.every((p) => p.status === "failed")
  ) {
    if (items.length) status = "failed";
    else if (
      order.status === "created" &&
      row.status !== "pending" &&
      row.status !== "authorized"
    ) {
      status =
        Date.now() - Number(row.created) > 1800000
          ? "expired"
          : closed || row.status === "cancelled"
            ? "cancelled"
            : "created";
    }
  }
  const paid = status === "captured";
  const updated = await c.ledger.transition(
    row,
    status,
    paid ? captured!.id : null,
    paid ? (capturedAt ?? Date.now()) : null,
  );
  const latest = updated ?? (await lookup(c, "reference", row.reference));
  check(latest);
  if (paid) check(latest.payment_id === captured!.id);
  if (paid && updated) console.info("Donation captured", row.reference);
  const outcome = await result(c, latest);
  if (notify && outcome.status === "captured" && outcome.receipt) {
    await sendConfirmationEmails(c, latest, outcome, false);
  }
  if (outcome.status === "failed" && items.length) {
    const last = items.reduce((a, b) => ((b.created_at ?? 0) > (a.created_at ?? 0) ? b : a));
    if (last.error_reason === "payment_timed_out") outcome.timedOut = true;
  }
  return outcome;
}
async function webhook(c: Config, request: Request, bytes: Uint8Array<ArrayBuffer>) {
  check(
    await validSignature(c.webhook, request.headers.get("x-razorpay-signature") ?? "", bytes),
    "signature",
    401,
  );
  const body = JSON.parse(new TextDecoder().decode(bytes));
  if (!["order.paid", "payment.captured", "payment.failed"].includes(body.event)) return;
  const id = hex(await crypto.subtle.digest("SHA-256", bytes));
  if (await c.ledger.hasEvent(id)) return;
  const entity = body.payload?.payment?.entity;
  const order = body.payload?.order?.entity;
  const orderKey = orderId.parse(entity?.order_id ?? order?.id);
  const row = await lookup(c, "order_id", orderKey);
  if (!row) return; // Unrelated merchant orders are outside this ledger.
  if (order)
    check(
      order.id === orderKey &&
        order.amount === Number(row.amount) &&
        order.currency === "INR" &&
        order.receipt === row.reference,
    );
  if (entity) check(entity.amount === Number(row.amount) && entity.currency === "INR");
  // Use the authenticated capture/order-paid notification time when provided.
  // Payment created_at can precede capture and must not be substituted for it.
  const occurred = Number(body.created_at) * 1000;
  const capturedAt =
    body.event !== "payment.failed" &&
    Number.isSafeInteger(occurred) &&
    occurred >= Number(row.created) - 5000 &&
    occurred <= Date.now() + 60_000
      ? occurred
      : undefined;
  const state = await reconcile(
    c,
    row,
    body.event === "payment.captured" ? paymentId.parse(entity?.id) : undefined,
    false,
    false,
    capturedAt,
  );
  if (body.event !== "payment.failed") {
    const receipt = state.receipt;
    check(state.status === "captured" && receipt, "pending", 503);
    await sendConfirmationEmails(c, row, state, true);
  }
  await c.ledger.recordEvent(id, Date.now());
}
async function rateLimit(c: Config, bucket: string, max: number) {
  const minute = Math.floor(Date.now() / 60000);
  const hits = await c.ledger.hit(await hash(bucket + ":" + minute), minute);
  check(hits <= max, "slow_down", 429);
}

async function readBody(request: Request, limit: number) {
  const reader = request.body?.getReader();
  check(reader, "body", 400);
  const bytes = new Uint8Array(limit);
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (length + value.length > limit) {
      await reader.cancel();
      throw new Problem("size", 413);
    }
    bytes.set(value, length);
    length += value.length;
  }
  return bytes.slice(0, length);
}
function json(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: { "cache-control": "private, no-store", "x-content-type-options": "nosniff" },
  });
}
function redirectResponse(location: string) {
  return new Response(null, {
    status: 303,
    headers: {
      location,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
async function parseCallbackFields(request: Request): Promise<Record<string, string>> {
  const ct = request.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
  if (ct === "application/x-www-form-urlencoded") {
    const params = new URLSearchParams(new TextDecoder().decode(await readBody(request, 16384)));
    return Object.fromEntries(params.entries());
  }
  if (ct === "multipart/form-data") {
    const form = await request.formData();
    const entries: Record<string, string> = {};
    form.forEach((value, key) => {
      if (typeof value === "string") entries[key] = value;
    });
    return entries;
  }
  return {};
}
async function hostedCallback(c: Config, request: Request, ip: string) {
  check(request.method === "GET" || request.method === "POST", "method", 405);
  await rateLimit(c, ip + ":callback", 120);
  let outcome: PaymentResult | undefined;
  if (request.method === "POST") {
    try {
      const fields = await parseCallbackFields(request);
      const oid = orderId.safeParse(fields["razorpay_order_id"]);
      const pid = paymentId.safeParse(fields["razorpay_payment_id"]);
      const sig = z
        .string()
        .regex(/^[a-f0-9]{64}$/)
        .safeParse(fields["razorpay_signature"]);
      if (oid.success && pid.success && sig.success) {
        const row = await lookup(c, "order_id", oid.data);
        if (
          row &&
          (await validSignature(c.secret, sig.data, encoder.encode(oid.data + "|" + pid.data)))
        ) {
          outcome = await reconcile(c, row, pid.data);
        }
      } else if (fields["error[metadata]"]) {
        const meta = JSON.parse(fields["error[metadata]"]) as { order_id?: unknown };
        const failedOrder = orderId.safeParse(meta?.order_id);
        if (failedOrder.success) {
          const row = await lookup(c, "order_id", failedOrder.data);
          if (row) outcome = await reconcile(c, row);
        }
      }
    } catch {
      /* Redirect back to origin so client recovery checks durable order status cleanly. */
    }
  }
  if (outcome && isCapturedDonation(outcome))
    return redirectResponse(c.origin + "/donation-confirmation");
  if (outcome?.status === "failed" || outcome?.status === "cancelled")
    return redirectResponse(c.origin + "/contact");
  return redirectResponse(c.origin + "/donate");
}
export async function handlePayment(request: Request, c: Config) {
  try {
    if (new URL(request.url).pathname.startsWith("/api/meta/")) return await handleMeta(request, c);
    const path = new URL(request.url).pathname.slice("/api/donations/".length);
    const ip =
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-vercel-forwarded-for") ??
      "local";
    if (path === "callback") {
      return await hostedCallback(c, request, ip);
    }
    check(request.method === "POST", "method", 405);
    check(
      request.headers.get("content-type")?.split(";")[0]?.trim() === "application/json",
      "format",
      415,
    );
    if (path === "webhook") {
      await webhook(c, request, await readBody(request, 65536));
      return json({ received: true });
    }
    check(["create", "verify", "status"].includes(path), "route", 404);
    check(
      request.headers.get("origin") === c.origin &&
        request.headers.get("sec-fetch-site") !== "cross-site",
      "origin",
      403,
    );
    await rateLimit(c, ip + ":" + path, path === "create" ? 12 : 120);
    const body = JSON.parse(new TextDecoder().decode(await readBody(request, 8192)));
    const tokenHash = await hash(tokenBody.parse(body).token);
    if (path === "create") {
      const { donor, meta } = createBody.parse(body);
      let context: MetaContext | undefined;
      if (meta && c.meta) {
        try {
          context = await makeMetaContext(
            meta,
            request,
            c.origin,
            c.mode === "test",
            c.meta.config.trustedProxy,
          );
        } catch {
          /* Invalid optional analytics cannot block a donation. */
        }
      }
      return json(await reserve(c, tokenHash, donor, context));
    }
    const row = await lookup(c, "token_hash", tokenHash);
    check(row, "unknown", 404);
    if (path === "verify") {
      const proof = verifyBody.parse(body);
      check(
        proof.razorpay_order_id === row.order_id &&
          (await validSignature(
            c.secret,
            proof.razorpay_signature,
            encoder.encode(row.order_id + "|" + proof.razorpay_payment_id),
          )),
        "signature",
        401,
      );
      return json(await reconcile(c, row, proof.razorpay_payment_id));
    }
    const { closed, refresh } = tokenBody
      .extend({ closed: z.boolean().optional(), refresh: z.boolean().optional() })
      .strict()
      .parse(body);
    if (refresh === false) return json(await result(c, row));
    return json(await reconcile(c, row, undefined, closed));
  } catch (error) {
    if (error instanceof Problem) return json({ error: error.code }, error.status);
    if (error instanceof SyntaxError || error instanceof z.ZodError)
      return json({ error: "invalid" }, 400);
    console.warn("Donation service temporarily unavailable");
    return json({ error: "unavailable" }, 503);
  }
}

export function resolveAllowedOrigins(vars: Record<string, string | undefined>): Set<string> {
  const allowed = new Set<string>();
  const configured = vars["DONATION_ORIGIN"] ?? "";
  for (const entry of configured.split(",")) {
    const trimmed = entry.trim().replace(/\/$/, "");
    if (!trimmed) continue;
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" || parsed.origin !== trimmed) {
      throw Error("Invalid donation origin");
    }
    allowed.add(parsed.origin);
  }
  // Trust Vercel's canonical production host automatically alongside explicit DONATION_ORIGIN entries.
  if (
    vars["VERCEL"] === "1" &&
    vars["VERCEL_ENV"] === "production" &&
    vars["VERCEL_PROJECT_PRODUCTION_URL"]
  ) {
    const host = vars["VERCEL_PROJECT_PRODUCTION_URL"]
      .trim()
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "");
    if (host) {
      const parsed = new URL("https://" + host);
      if (parsed.protocol === "https:" && parsed.hostname === host) {
        allowed.add(parsed.origin);
      }
    }
  }
  return allowed;
}

async function handleMeta(request: Request, c: Config) {
  check(request.method === "POST", "method", 405);
  check(c.meta, "tracking_unavailable", 503);
  const { store, config } = c.meta;
  const path = new URL(request.url).pathname;
  if (path === "/api/meta/retry") {
    check(
      config.retrySecret && request.headers.get("authorization") === "Bearer " + config.retrySecret,
      "authorization",
      401,
    );
    check(!!config.token, "tracking_unavailable", 503);
    await store.prune(Date.now() - 7 * 86400_000);
    for (const row of await store.captures()) {
      const raw = await store.context(row.reference);
      if (!raw) continue;
      const context = JSON.parse(raw) as MetaContext;
      if (metaEnabled(config, context.test))
        await queueMeta(
          store,
          context,
          paymentMetaEvent(row.payment_id, Number(row.amount), Number(row.verified), context.test),
        );
    }
    return json(await flushMeta(store, config));
  }
  check(
    request.headers.get("origin") === c.origin &&
      request.headers.get("sec-fetch-site") !== "cross-site",
    "origin",
    403,
  );
  check(
    request.headers.get("content-type")?.split(";")[0]?.trim() === "application/json",
    "format",
    415,
  );
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-vercel-forwarded-for") ??
    "local";
  await rateLimit(c, ip + ":meta", 90);
  const body = JSON.parse(new TextDecoder().decode(await readBody(request, 2048)));
  if (path === "/api/meta/consent") {
    const { consentId } = z.object({ consentId: z.string().uuid() }).strict().parse(body);
    await store.revoke(consentId);
    return json({ revoked: true });
  }
  check(path === "/api/meta/events", "route", 404);
  const parsed = pageMetaSchema.parse(body);
  const { eventName, eventId, eventTime, ...input } = parsed;
  const context = await makeMetaContext(
    input,
    request,
    c.origin,
    c.mode === "test",
    config.trustedProxy,
  );
  if (!metaEnabled(config, context.test)) return json({ queued: false, reason: "disabled" });
  if (!(await store.consent(context.consentId))) return json({ queued: false, reason: "consent" });
  await queueMeta(store, context, { eventName, eventId, eventTime, test: context.test });
  await flushMeta(store, config);
  return json({ queued: true });
}

let store: Promise<{ ledger: Ledger; key: string; meta: MetaStore }> | undefined;
export async function donationApi(
  request: Request,
  env: unknown,
  defer?: (task: Promise<unknown>) => void,
) {
  // Diagnostics are restricted to category names in the function log.
  let stage = "credentials";
  try {
    const vars = { ...process.env, ...(env as Record<string, string>) };
    const {
      RAZORPAY_KEY_ID: key,
      RAZORPAY_KEY_SECRET: secret,
      RAZORPAY_WEBHOOK_SECRET: webhook = "",
      RAZORPAY_MODE: mode,
      DONATION_DATA_KEY: dataKey,
    } = vars;
    const supabaseUrl = vars["NEXT_PUBLIC_SUPABASE_URL"];
    const serviceKey = vars["SUPABASE_SERVICE_ROLE_KEY"];
    const custom = !!(vars["DONATION_DATABASE_URL"] || vars["DONATION_DATABASE_TOKEN"]);
    const url = custom ? vars["DONATION_DATABASE_URL"] : vars["TURSO_DATABASE_URL"];
    const token = custom ? vars["DONATION_DATABASE_TOKEN"] : vars["TURSO_AUTH_TOKEN"];
    const target = new URL(request.url);
    const local =
      import.meta.env.DEV && ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
    if (
      !key ||
      !secret ||
      !(mode === "test" || mode === "live") ||
      !key.startsWith("rzp_" + mode + "_")
    )
      throw Error();
    if (!local) {
      if (mode !== "live") throw Error();
      stage = "origin";
      const allowedOrigins = resolveAllowedOrigins(vars);
      if (allowedOrigins.size === 0 || !allowedOrigins.has(target.origin)) throw Error();
      stage = "webhook";
      if (!webhook.trim()) throw Error();
      stage = "encryption";
      if (!dataKey || !/^[a-f0-9]{64}$/i.test(dataKey)) throw Error();
      stage = "database credentials";
      if (!(supabaseUrl && serviceKey) && !(url && token)) throw Error();
    }
    stage = "database initialization";
    store ??= (async () => {
      if (serviceKey) {
        if (!supabaseUrl || !dataKey || !/^[a-f0-9]{64}$/i.test(dataKey)) throw Error();
        const { supabaseLedger } = await import("./supabase-ledger");
        return {
          ledger: supabaseLedger(supabaseUrl, serviceKey),
          key: dataKey,
          meta: supabaseMetaStore(supabaseUrl, serviceKey),
        };
      }
      let db;
      if (url && token && dataKey) db = { sql: remoteStore(url, token), key: dataKey };
      else if (import.meta.env.DEV && local) db = (await import("./local-donations")).localStore();
      else throw Error();
      if (!/^[a-f0-9]{64}$/i.test(db.key)) throw Error();
      await initialize(db.sql);
      return { ledger: sqliteLedger(db.sql), key: db.key, meta: await sqliteMetaStore(db.sql) };
    })().catch((error) => {
      store = undefined;
      throw error;
    });
    const db = await store;
    const email: DonationEmailConfig = {
      apiKey: vars["DONATION_HOSTINGER_MAIL_API_KEY"]?.trim() ?? "",
      alertMailboxId: vars["DONATION_HOSTINGER_ALERT_MAILBOX_ID"]?.trim() ?? "",
      receiptMailboxId: vars["DONATION_HOSTINGER_RECEIPT_MAILBOX_ID"]?.trim() ?? "",
      alertTo: vars["DONATION_EMAIL_ALERT_TO"]?.trim() ?? "",
      testTo: vars["DONATION_EMAIL_TEST_TO"]?.trim() ?? "",
    };
    return await handlePayment(request, {
      ledger: db.ledger,
      key,
      secret,
      webhook,
      mode,
      origin: target.origin,
      dataKey: db.key,
      ...(defer ? { defer } : {}),
      meta: {
        store: db.meta,
        config: {
          token: vars["META_CAPI_ACCESS_TOKEN"]?.trim() ?? "",
          testCode: vars["META_CAPI_TEST_EVENT_CODE"]?.trim() || undefined,
          retrySecret: vars["META_CAPI_RETRY_SECRET"]?.trim() || undefined,
          trustedProxy:
            vars["META_CAPI_TRUSTED_PROXY"] === "cloudflare" ||
            vars["META_CAPI_TRUSTED_PROXY"] === "vercel"
              ? vars["META_CAPI_TRUSTED_PROXY"]
              : undefined,
        },
      },
      ...(email.apiKey ? { email } : {}),
    });
  } catch {
    console.warn("Donation checkout unavailable", stage);
    return json({ error: "configuration" }, 503);
  }
}
