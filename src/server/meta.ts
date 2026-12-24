import { z } from "zod";
import {
  META_PIXEL_ID,
  metaCampaignPaths,
  metaPagePaths,
  donationEventId,
  purchaseForDonation,
  type MetaBrowserEvent,
} from "../lib/meta";
import type { MetaStore } from "./meta-store";

export type MetaConfig = {
  token: string;
  testCode?: string | undefined;
  retrySecret?: string | undefined;
  trustedProxy?: "cloudflare" | "vercel" | undefined;
};
export type MetaContext = {
  consentId: string;
  sourceUrl: string;
  userData: Record<string, string | string[]>;
  test: boolean;
};
export const metaContextSchema = z
  .object({
    consentId: z.string().uuid(),
    sourceUrl: z.string().url().max(256),
    fbp: z
      .string()
      .regex(/^fb\.1\.\d{13}\.[0-9]{1,30}$/)
      .optional(),
    fbc: z
      .string()
      .regex(/^fb\.1\.\d{13}\.[A-Za-z0-9_-]{1,200}$/)
      .optional(),
  })
  .strict();
export async function makeMetaContext(
  input: unknown,
  request: Request,
  origin: string,
  test: boolean,
  trustedProxy?: MetaConfig["trustedProxy"],
): Promise<MetaContext> {
  const data = metaContextSchema.parse(input);
  const url = new URL(data.sourceUrl);
  if (
    url.origin !== origin ||
    !metaPagePaths.has(url.pathname) ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw new z.ZodError([
      { code: "custom", path: ["sourceUrl"], message: "Invalid tracking source" },
    ]);
  const userData: MetaContext["userData"] = {
    client_user_agent: (request.headers.get("user-agent") ?? "").slice(0, 512),
  };
  if (!userData["client_user_agent"])
    throw new z.ZodError([{ code: "custom", path: [], message: "Missing browser context" }]);
  // Only enable this for the actual hosting ingress. Never accept an IP from
  // JSON or a generic forwarded header on an untrusted origin.
  const forwardedIp =
    trustedProxy === "cloudflare"
      ? (request.headers.get("cf-connecting-ipv6") ?? request.headers.get("cf-connecting-ip"))
      : trustedProxy === "vercel"
        ? request.headers.get("x-vercel-forwarded-for")
        : null;
  if (forwardedIp && z.union([z.ipv4(), z.ipv6()]).safeParse(forwardedIp).success)
    userData["client_ip_address"] = forwardedIp;
  if (data.fbp) userData["fbp"] = data.fbp;
  if (data.fbc) userData["fbc"] = data.fbc;
  // Automatic landing-page measurement never includes donor contact fields,
  // including email/phone hashes. Receipt data stays in the payment backend.
  return { consentId: data.consentId, sourceUrl: data.sourceUrl, userData, test };
}
export function metaEnabled(config: MetaConfig | undefined, test: boolean) {
  return !!config?.token && (!test || !!config.testCode);
}
export async function queueMeta(store: MetaStore, context: MetaContext, event: MetaBrowserEvent) {
  // Retain an idempotency row for recovered legacy captures too. flushMeta
  // discards disabled routes before delivery, so old captures cannot occupy
  // all ten recovery slots forever and starve eligible /donate payments.
  if (!(await store.consent(context.consentId))) return;
  const payload = {
    event_name: event.eventName,
    event_id: event.eventId,
    event_time: event.eventTime,
    action_source: "website",
    event_source_url: context.sourceUrl,
    user_data: measurementUserData(context.userData),
    ...(event.value !== undefined ? { custom_data: { value: event.value, currency: "INR" } } : {}),
  };
  // The existing recovery query searches for a missing donate: row. Insert
  // Purchase first so a crash between writes still leaves the capture eligible
  // for recovery. Repeated attempts are safe because the outbox ID is unique.
  const purchase = purchaseForDonation(event);
  if (purchase) {
    await store.enqueue(
      purchase.eventId,
      context.consentId,
      JSON.stringify({
        event: { ...payload, event_name: purchase.eventName, event_id: purchase.eventId },
        test: context.test,
      }),
    );
  }
  await store.enqueue(
    event.eventId,
    context.consentId,
    JSON.stringify({ event: payload, test: context.test }),
  );
}
function measurementUserData(data: MetaContext["userData"]) {
  // Also redact contacts from contexts saved by the earlier opt-in integration.
  return Object.fromEntries(
    Object.entries(data).filter(([key]) =>
      ["client_user_agent", "client_ip_address", "fbp", "fbc"].includes(key),
    ),
  );
}
export function paymentMetaEvent(
  paymentId: string,
  amount: number,
  time: number,
  test: boolean,
): MetaBrowserEvent {
  return {
    eventName: "Donate",
    eventId: donationEventId(paymentId),
    eventTime: Math.floor(time / 1000),
    value: amount / 100,
    test,
  };
}

// Leases serialize concurrent requests; retries preserve the original payload, time and ID.
// Never log Meta's response, token, or matching data.
export async function flushMeta(store: MetaStore, config: MetaConfig) {
  let sent = 0;
  const pending = await store.due(Date.now());
  await Promise.all(
    pending.map(async (row) => {
      const now = Date.now(),
        lease = now + 30_000;
      if (!(await store.claim(row.id, now, lease))) return;
      let state: "sent" | "pending" | "dead" = "pending",
        code = "transport";
      try {
        const payload = JSON.parse(row.payload);
        const age = Math.floor(now / 1000) - payload.event.event_time;
        // Test codes are never applied retroactively to production queue entries.
        if (!metaPagePaths.has(new URL(payload.event.event_source_url).pathname)) {
          state = "dead";
          code = "route_disabled";
        } else if (age > 7 * 86400 || age < -60 || (payload.test && !config.testCode)) {
          state = "dead";
          code = "expired_or_test_disabled";
        } else if (await store.consent(row.consent_id)) {
          payload.event.user_data = measurementUserData(payload.event.user_data);
          const response = await fetch(`https://graph.facebook.com/v25.0/${META_PIXEL_ID}/events`, {
            method: "POST",
            redirect: "error",
            signal: AbortSignal.timeout(6000),
            headers: {
              authorization: "Bearer " + config.token,
              "content-type": "application/json",
            },
            body: JSON.stringify({
              data: [payload.event],
              ...(payload.test ? { test_event_code: config.testCode } : {}),
            }),
          });
          const data = (await response.json()) as {
            events_received?: number;
            error?: { is_transient?: boolean };
          };
          if (response.ok && data.events_received === 1 && !data.error) {
            state = "sent";
            code = "accepted";
            sent++;
          } else {
            code = "meta_" + response.status;
            if (!(
              response.status === 429 ||
              response.ok ||
              response.status >= 500 ||
              data.error?.is_transient ||
              response.status === 401 ||
              response.status === 403
            ))
              state = "dead";
          }
        } else {
          state = "dead";
          code = "consent_revoked";
        }
      } catch {
        /* A later webhook, poll or authenticated scheduled retry drains pending entries. */
      }
      if (state === "pending" && Number(row.attempts) >= 19) {
        state = "dead";
        code = "retry_limit";
      }
      const backoff = Math.min(3600_000, 30_000 * 2 ** Math.min(Number(row.attempts), 7));
      await store.finish(row.id, lease, state, now + backoff, code);
    }),
  );
  return { sent, considered: pending.length };
}

export const pageMetaSchema = metaContextSchema
  .extend({
    eventName: z.enum(["PageView", "ViewContent"]),
    eventId: z.string().uuid(),
    eventTime: z.number().int(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const age = Math.floor(Date.now() / 1000) - data.eventTime;
    if (
      age < -60 ||
      age > 300 ||
      (data.eventName === "ViewContent" && !metaCampaignPaths.has(new URL(data.sourceUrl).pathname))
    )
      ctx.addIssue({ code: "custom", message: "Invalid page event" });
  });
