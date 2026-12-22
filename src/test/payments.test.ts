// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DonationEmailConfig } from "../server/donation-email";
import { handlePayment, resolveAllowedOrigins, donationApi } from "../server/donations";
import { initialize } from "../server/donation-store";
import { sqliteLedger } from "../server/ledger";
import { sqlite } from "../server/local-donations";

const origin = "https://donate.example";
const donor = {
  firstName: "Asha",
  lastName: "Devi",
  email: "asha@example.org",
  phone: "9876543210",
  cause: "food",
  amount: 501,
  dedication: "Birthday",
  wants80g: true,
  pan: "ABCDE1234F",
  address: "123 Example Street",
};
const token = crypto.randomUUID();
const sign = (key: string, text: string) => createHmac("sha256", key).update(text).digest("hex");
const baseOrder = {
  id: "order_abc123",
  status: "created",
  amount: 50100,
  currency: "INR",
  amount_paid: 0,
  receipt: "",
  notes: { donation_ref: "" },
};
const payment = {
  id: "pay_abc123",
  order_id: baseOrder.id,
  amount: 50100,
  currency: "INR",
  status: "captured",
  captured: true,
  amount_refunded: 0,
};
const config = {
  key: "rzp_test_fixture",
  secret: "test-api",
  webhook: "test-hook",
  mode: "test" as const,
  origin,
  dataKey: "cd".repeat(32),
};
const proof = {
  token,
  razorpay_order_id: baseOrder.id,
  razorpay_payment_id: payment.id,
  razorpay_signature: sign(config.secret, baseOrder.id + "|" + payment.id),
};
let db: DatabaseSync,
  order = baseOrder,
  payments: (typeof payment)[] = [],
  creates = 0,
  loseResponse = false;
let mode: "live" | "test";
let email: DonationEmailConfig | undefined;
let receiptResponse: number;
let emailRequests: { mailbox: string; body: Record<string, unknown> }[];
const hostingerEmail = {
  apiKey: "hostinger_fixture",
  alertMailboxId: "ACdonationfixture",
  receiptMailboxId: "ACreceiptfixture",
  alertTo: "foundation@example.org",
  testTo: "",
};
function post(path: string, data: unknown, headers: Record<string, string> = {}) {
  return handlePayment(
    new Request(origin + "/api/donations/" + path, {
      method: "POST",
      headers: { origin, "content-type": "application/json", ...headers },
      body: typeof data === "string" ? data : JSON.stringify(data),
    }),
    { ...config, mode, ...(email ? { email } : {}), ledger: sqliteLedger(sqlite(db)) },
  );
}
function deliver(event: string, payload: object) {
  const body = JSON.stringify({ event, payload });
  return post("webhook", body, { "x-razorpay-signature": sign(config.webhook, body) });
}
async function create(details = donor) {
  const res = await post("create", { token, donor: details });
  expect(res.status).toBe(200);
  return res.json();
}
function settle() {
  payments = [{ ...payment }];
  order.status = "paid";
  order.amount_paid = order.amount;
}
beforeEach(async () => {
  db = new DatabaseSync(":memory:");
  await initialize(sqlite(db));
  order = { ...baseOrder };
  payments = [];
  creates = 0;
  loseResponse = false;
  mode = "test";
  email = undefined;
  receiptResponse = 204;
  emailRequests = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (url.startsWith("https://api.mail.hostinger.com/api/v1/mailboxes/")) {
        const mailbox = new URL(url).pathname.split("/")[4]!;
        expect(new Headers(init.headers).get("authorization")).toBe("Bearer hostinger_fixture");
        emailRequests.push({
          mailbox,
          body: JSON.parse(String(init.body)),
        });
        return new Response(null, {
          status: mailbox === hostingerEmail.receiptMailboxId ? receiptResponse : 204,
        });
      }
      expect(url.startsWith("https://api.razorpay.com/v1/orders")).toBe(true);
      if (init.method === "POST") {
        creates++;
        const body = JSON.parse(String(init.body));
        expect(Object.keys(body).sort()).toEqual(["amount", "currency", "notes", "receipt"]);
        order = { ...baseOrder, ...body };
        if (loseResponse) throw Error("network");
        return Response.json(order);
      }
      if (url.includes("?receipt=")) return Response.json({ items: [order] });
      if (url.endsWith("/payments")) return Response.json({ items: payments });
      return Response.json(order);
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  db.close();
});
describe("Donation API with provider fixtures and real SQLite transactions", () => {
  it("reserves once, stores paise, protects donor details and rejects changed retries", async () => {
    const r = await create();
    expect(r).toMatchObject({ amount: 50100, status: "created", orderId: order.id });
    expect(r.reference).toEqual(order.receipt);
    expect(JSON.stringify(r)).not.toContain("Asha");
    const stored = JSON.stringify(db.prepare("SELECT * FROM donations").all());
    for (const value of [token, donor.email, donor.phone, donor.pan, donor.address])
      expect(stored).not.toContain(value);
    await create();
    expect(creates).toBe(1);
    expect((await post("create", { token, donor: { ...donor, amount: 200 } })).status).toBe(409);
  });
  it("reads a webhook-confirmed receipt without querying Razorpay during checkout polling", async () => {
    const { reference } = await create();
    settle();
    const provider = vi.mocked(fetch);
    provider.mockClear();

    const poll = () => post("status", { token, refresh: false });
    expect(await (await poll()).json()).toMatchObject({ status: "created" });
    expect(provider).not.toHaveBeenCalled();

    expect((await deliver("payment.captured", { payment: { entity: payment } })).status).toBe(200);
    expect(provider).toHaveBeenCalled();
    provider.mockClear();
    expect(await (await poll()).json()).toMatchObject({
      status: "captured",
      receipt: { number: reference, paymentId: payment.id },
    });
    expect(provider).not.toHaveBeenCalled();
  });
  it("rejects foreign origins, invalid tax fields, bad amounts, and unknown tokens", async () => {
    expect(
      (await post("create", { token, donor }, { origin: "https://other.example" })).status,
    ).toBe(403);
    for (const invalid of [
      { amount: 9 },
      { amount: 2000000 },
      { amount: 10.25 },
      { pan: "bad" },
      { email: "a" },
    ]) {
      expect((await post("create", { token, donor: { ...donor, ...invalid } })).status).toBe(400);
    }
    expect((await post("status", { token })).status).toBe(404);
    expect(creates).toBe(0);
  });
  it("reconciles a lost order response without posting a second order", async () => {
    loseResponse = true;
    expect((await post("create", { token, donor })).status).toBe(503);
    expect((await create()).orderId).toBe(order.id);
    expect(creates).toBe(1);
  });
  it("rejects invalid signatures and order substitution before verification", async () => {
    await create();
    settle();
    for (const change of [
      { razorpay_signature: "0".repeat(64) },
      { razorpay_order_id: "order_other1" },
    ]) {
      expect((await post("verify", { ...proof, ...change })).status).toBe(401);
    }
    expect(db.prepare("SELECT payment_id FROM donations").get()?.["payment_id"]).toBeNull();
  });
  it("requires captured payment AND a paid matching order", async () => {
    await create();
    payments = [{ ...payment, status: "authorized", captured: false }];
    order.status = "attempted";
    expect(await (await post("verify", proof)).json()).toMatchObject({ status: "authorized" });
    payments = [payment];
    expect(await (await post("verify", proof)).json()).toMatchObject({ status: "pending" });
    settle();
    for (const mismatch of [
      { currency: "USD" },
      { amount: 500 },
      { order_id: "order_another" },
      { id: "pay_another" },
    ]) {
      payments = [{ ...payment, ...mismatch }];
      expect((await post("verify", proof)).status).toBe(409);
    }
    settle();
    order.receipt = "another";
    expect((await post("status", { token })).status).toBe(409);
  });
  it("keeps signed or authorized UPI attempts pending when Razorpay's payment list temporarily has no entry", async () => {
    await create();
    expect(await (await post("verify", proof)).json()).toMatchObject({ status: "pending" });
    expect(await (await post("status", { token, closed: true })).json()).toMatchObject({
      status: "pending",
    });
    payments = [{ ...payment, status: "authorized", captured: false }];
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "authorized" });
    payments = [];
    expect(await (await post("status", { token, closed: true })).json()).toMatchObject({
      status: "pending",
    });
    settle();
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "captured" });
  });
  it("issues one stable receipt across callback, polling and duplicate signed events", async () => {
    const r = await create();
    settle();
    const body = JSON.stringify(
      { event: "payment.captured", payload: { payment: { entity: payment } } },
      null,
      2,
    );
    const headers = { "x-razorpay-signature": sign(config.webhook, body) };
    expect((await post("webhook", body + " ", headers)).status).toBe(401);
    const deliveries = await Promise.all([
      post("webhook", body, headers),
      post("verify", proof),
      post("webhook", body, headers),
    ]);
    expect(deliveries.map((x) => x.status)).toEqual([200, 200, 200]);
    const verified = await deliveries[1]!.json();
    expect(verified.receipt).toMatchObject({
      name: "Asha Devi",
      number: r.reference,
      paymentId: payment.id,
      taxRequested: true,
      test: true,
    });
    expect(await (await post("status", { token })).json()).toEqual(verified);
    expect(db.prepare("SELECT * FROM donation_events").all()).toHaveLength(1);
    expect(db.prepare("SELECT * FROM donations").all()).toHaveLength(1);
  });
  it("handles failure, later order.paid without a browser callback and out-of-order delivery", async () => {
    await create();
    payments = [{ ...payment, status: "failed", captured: false }];
    const deliver = async (event: string) => {
      const body = JSON.stringify({
        event,
        payload: { order: { entity: order }, payment: { entity: payments[0] } },
      });
      return post("webhook", body, { "x-razorpay-signature": sign(config.webhook, body) });
    };
    expect((await deliver("payment.failed")).status).toBe(200);
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "failed" });
    settle();
    expect((await deliver("order.paid")).status).toBe(200);
    payments = [{ ...payment, status: "failed", captured: false }];
    await deliver("payment.failed");
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "captured" });
  });
  it("sends a foundation alert and retries only the failed PDF receipt", async () => {
    mode = "live";
    email = hostingerEmail;
    const { reference } = await create();
    const failed = { ...payment, status: "failed", captured: false };
    payments = [failed];
    expect((await deliver("payment.failed", { payment: { entity: failed } })).status).toBe(200);
    expect(emailRequests).toHaveLength(0);

    settle();
    receiptResponse = 429;
    const captured = { payment: { entity: payment } };
    const response = await deliver("payment.captured", captured);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "receipt_email" });
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "captured" });

    receiptResponse = 204;
    expect((await deliver("order.paid", { order: { entity: order } })).status).toBe(200);
    expect((await deliver("payment.captured", captured)).status).toBe(200);
    const alerts = emailRequests.filter((request) => request.mailbox === email?.alertMailboxId);
    const receipts = emailRequests.filter((request) => request.mailbox === email?.receiptMailboxId);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]?.body).toMatchObject({
      to: [email.alertTo],
      text: expect.stringContaining(donor.email),
    });
    expect(alerts[0]?.body).not.toHaveProperty("attachments");
    expect(receipts).toHaveLength(2);
    for (const { body } of [...alerts, ...receipts]) {
      const message = String(body["text"]);
      expect(message).toContain(reference);
      expect(message).toContain("₹501");
      for (const value of [donor.pan, donor.address, donor.phone])
        expect(message).not.toContain(value);
    }
    expect(receipts[1]?.body).toMatchObject({
      to: [donor.email],
      attachments: [
        {
          filename: `Donation-receipt-${reference}.pdf`,
          contentType: "application/pdf",
          content: expect.stringMatching(/^JVBERi0/),
        },
      ],
    });
  });
  it("claims each email once when paid webhook events race", async () => {
    mode = "live";
    email = hostingerEmail;
    await create({ ...donor, firstName: "आशा", lastName: "देवी शर्मा" });
    settle();
    const captured = { payment: { entity: payment } };
    const paid = { order: { entity: order } };
    await Promise.all([deliver("payment.captured", captured), deliver("order.paid", paid)]);
    expect((await deliver("payment.captured", captured)).status).toBe(200);
    expect((await deliver("order.paid", paid)).status).toBe(200);
    expect(emailRequests.map(({ mailbox }) => mailbox).sort()).toEqual([
      email.alertMailboxId,
      email.receiptMailboxId,
    ]);
  });
  it("sends confirmation emails on verify without duplicating on later webhook", async () => {
    mode = "live";
    email = hostingerEmail;
    await create();
    settle();
    const verified = await post("verify", proof);
    expect(verified.status).toBe(200);
    expect(await verified.json()).toMatchObject({ status: "captured" });
    expect(emailRequests.map(({ mailbox }) => mailbox).sort()).toEqual([
      email.alertMailboxId,
      email.receiptMailboxId,
    ]);
    expect((await deliver("payment.captured", { payment: { entity: payment } })).status).toBe(200);
    expect(emailRequests).toHaveLength(2);
  });
  it.each([undefined, "qa@example.org"])(
    "sends test email only to an explicit QA inbox (%s)",
    async (testTo) => {
      email = { ...hostingerEmail, testTo: testTo ?? "" };
      await create();
      settle();
      expect((await deliver("order.paid", { order: { entity: order } })).status).toBe(200);
      if (!testTo) {
        expect(emailRequests).toHaveLength(0);
        return;
      }
      expect(emailRequests).toHaveLength(2);
      for (const { body } of emailRequests)
        expect(body).toMatchObject({ to: [testTo], subject: expect.stringMatching(/^\[TEST\]/) });
    },
  );
  it("maps only the latest provider timeout to actionable donor feedback", async () => {
    await create();
    order.status = "attempted";
    const timedOut = {
      ...payment,
      status: "failed",
      captured: false,
      error_reason: "payment_timed_out",
      created_at: 2,
    };
    payments = [timedOut];
    const r = await (await post("status", { token })).json();
    expect(r).toMatchObject({ status: "failed", timedOut: true });
    expect(r).not.toHaveProperty("error_reason");
    const next = { ...timedOut, created_at: 3, error_reason: "other" };
    payments = [next, timedOut];
    expect(await (await post("status", { token })).json()).not.toHaveProperty("timedOut");
  });
  it("distinguishes cancellation, expiry and late capture", async () => {
    await create();
    expect(await (await post("status", { token, closed: true })).json()).toMatchObject({
      status: "cancelled",
    });
    db.exec("UPDATE donations SET created=0");
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "expired" });
    settle();
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "captured" });
  });
  it("limits excessive creation requests", async () => {
    for (let i = 0; i < 12; i++) await post("create", { token });
    expect((await post("create", { token })).status).toBe(429);
  });
  it("handles hosted checkout form callbacks, rejects invalid signatures, and blocks open redirects", async () => {
    await create();
    const sendCallback = (method: "GET" | "POST", query = "", body?: string) =>
      handlePayment(
        new Request(origin + "/api/donations/callback" + query, {
          method,
          ...(body
            ? {
                headers: {
                  "content-type": "application/x-www-form-urlencoded",
                  origin: "https://api.razorpay.com",
                  "sec-fetch-site": "cross-site",
                },
                body,
              }
            : {}),
        }),
        { ...config, ledger: sqliteLedger(sqlite(db)) },
      );

    // Invalid signature & open-redirect attempt must not mark captured and must redirect safely to /donate.
    const bad = await sendCallback(
      "POST",
      "?next=//evil.example",
      new URLSearchParams({
        razorpay_order_id: proof.razorpay_order_id,
        razorpay_payment_id: proof.razorpay_payment_id,
        razorpay_signature: "0".repeat(64),
      }).toString(),
    );
    expect(bad.status).toBe(303);
    expect(bad.headers.get("location")).toBe(origin + "/donate");
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "created" });

    const pending = await sendCallback(
      "POST",
      "?next=/donation-confirmation",
      new URLSearchParams(proof).toString(),
    );
    expect(pending.headers.get("location")).toBe(origin + "/donate");

    const failedFields = new URLSearchParams({
      "error[metadata]": JSON.stringify({ order_id: baseOrder.id }),
    }).toString();
    const unverifiedFailure = await sendCallback("POST", "?next=/contact", failedFields);
    expect(unverifiedFailure.headers.get("location")).toBe(origin + "/donate");
    payments = [{ ...payment, status: "failed", captured: false }];
    order.status = "attempted";
    const failed = await sendCallback("POST", "", failedFields);
    expect(failed.headers.get("location")).toBe(origin + "/contact");

    // A signed callback can only send the donor to confirmation after capture.
    settle();
    const ok = await sendCallback("POST", "?next=/about", new URLSearchParams(proof).toString());
    expect(ok.status).toBe(303);
    expect(ok.headers.get("location")).toBe(origin + "/donation-confirmation");
    expect(await (await post("status", { token })).json()).toMatchObject({ status: "captured" });

    // Direct GET redirect stays safe.
    const cancel = await sendCallback("GET", "?next=/donation-confirmation&status=captured");
    expect(cancel.status).toBe(303);
    expect(cancel.headers.get("location")).toBe(origin + "/donate");
  });
  it("resolves comma-separated HTTPS origins and Vercel production alias, failing closed otherwise", async () => {
    expect([
      ...resolveAllowedOrigins({
        DONATION_ORIGIN:
          "https://anita-devi-foundation.vercel.app/, https://shrimatianitadevifoundation.org",
        VERCEL: "1",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "anita-devi-foundation-prod.vercel.app",
      }),
    ]).toEqual([
      "https://anita-devi-foundation.vercel.app",
      "https://shrimatianitadevifoundation.org",
      "https://anita-devi-foundation-prod.vercel.app",
    ]);
    expect(() => resolveAllowedOrigins({ DONATION_ORIGIN: "http://insecure.example" })).toThrow();
    expect(() =>
      resolveAllowedOrigins({ DONATION_ORIGIN: "https://example.org/with-path" }),
    ).toThrow();
    const rejected = await donationApi(
      new Request("https://untrusted.example/api/donations/status", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://untrusted.example" },
        body: JSON.stringify({ token }),
      }),
      {
        RAZORPAY_MODE: "live",
        RAZORPAY_KEY_ID: "rzp_live_fixture",
        RAZORPAY_KEY_SECRET: "secret",
        RAZORPAY_WEBHOOK_SECRET: "hook",
        DONATION_ORIGIN: "https://anita-devi-foundation.vercel.app",
        DONATION_DATA_KEY: "cd".repeat(32),
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY: "sb_secret_fixture",
      },
    );
    expect(rejected.status).toBe(503);
    expect(await rejected.json()).toEqual({ error: "configuration" });
  });
});
