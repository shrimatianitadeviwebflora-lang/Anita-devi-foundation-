// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handlePayment } from "../server/donations";
import { initialize } from "../server/donation-store";
import { sqlite } from "../server/local-donations";
import { sqliteLedger } from "../server/ledger";
import { sqliteMetaStore, type MetaStore } from "../server/meta-store";
import { flushMeta, makeMetaContext, queueMeta, type MetaConfig } from "../server/meta";

const origin = "https://donate.example";
const donor = {
  firstName: "Asha",
  lastName: "Devi",
  email: "ASHA@example.org",
  phone: "9876543210",
  cause: "food",
  amount: 501,
  dedication: "Private purpose",
  wants80g: true,
  pan: "ABCDE1234F",
  address: "123 Private Street",
};
const token = crypto.randomUUID();
const consent = {
  consentId: crypto.randomUUID(),
  sourceUrl: origin + "/donate",
  fbp: "fb.1.1700000000000.123",
  fbc: "fb.1.1700000000000.actualClick",
};
const payment = {
  id: "pay_fixture123",
  order_id: "order_fixture123",
  amount: 50100,
  currency: "INR",
  captured: true,
  status: "captured",
  amount_refunded: 0,
};
let db: DatabaseSync,
  store: MetaStore,
  mode: "live" | "test",
  captured: boolean,
  config: MetaConfig;
let providerRequests: {
  url: string;
  init: RequestInit;
  body: { data: Record<string, unknown>[]; test_event_code?: string };
}[];
let metaStatus: number, eventsReceived: number;
let defer: ((task: Promise<unknown>) => void) | undefined;
let order: Record<string, unknown>;
const secret = "fixture-secret";
const sign = (text: string) => createHmac("sha256", secret).update(text).digest("hex");
function request(path: string, body: object | string, headers: Record<string, string> = {}) {
  return handlePayment(
    new Request(origin + path, {
      method: "POST",
      headers: {
        origin,
        "content-type": "application/json",
        "user-agent": "Fixture Browser",
        ...headers,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    {
      key: "rzp_" + mode + "_fixture",
      secret,
      webhook: secret,
      origin,
      mode,
      dataKey: "cd".repeat(32),
      ledger: sqliteLedger(sqlite(db)),
      meta: { store, config },
      ...(defer ? { defer } : {}),
    },
  );
}
async function create(meta: unknown = consent) {
  const r = await request("/api/donations/create", { token, donor, ...(meta ? { meta } : {}) });
  expect(r.status).toBe(200);
  return r.json();
}
async function verify() {
  return request("/api/donations/verify", {
    token,
    razorpay_order_id: payment.order_id,
    razorpay_payment_id: payment.id,
    razorpay_signature: sign(payment.order_id + "|" + payment.id),
  });
}
async function webhook() {
  const body = JSON.stringify({
    event: "payment.captured",
    payload: { payment: { entity: payment } },
  });
  return request("/api/donations/webhook", body, { "x-razorpay-signature": sign(body) });
}
const calls = (name: string) =>
  providerRequests.filter((r) => r.body.data[0]?.["event_name"] === name);
beforeEach(async () => {
  db = new DatabaseSync(":memory:");
  await initialize(sqlite(db));
  store = await sqliteMetaStore(sqlite(db));
  mode = "live";
  captured = false;
  providerRequests = [];
  metaStatus = 200;
  eventsReceived = 1;
  config = { token: "fixture-meta-token", retrySecret: "fixture-retry-secret" };
  defer = undefined;
  order = {
    id: payment.order_id,
    amount: payment.amount,
    currency: "INR",
    amount_paid: 0,
    status: "created",
    receipt: "",
    notes: {},
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      if (url.startsWith("https://graph.facebook.com/")) {
        providerRequests.push({ url, init, body: JSON.parse(init.body as string) });
        return Response.json(
          metaStatus === 200
            ? { events_received: eventsReceived }
            : { error: { is_transient: metaStatus >= 500 } },
          { status: metaStatus },
        );
      }
      expect(url.startsWith("https://api.razorpay.com/v1/orders")).toBe(true);
      if (init.method === "POST") {
        const body = JSON.parse(init.body as string);
        order = { ...order, receipt: body.receipt, notes: body.notes };
      }
      if (url.endsWith("/payments")) return Response.json({ items: captured ? [payment] : [] });
      return Response.json({
        ...order,
        ...(captured ? { status: "paid", amount_paid: payment.amount } : {}),
      });
    }),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  db.close();
});

describe("Verified donation CAPI with real SQLite and mocked external providers", () => {
  it("preserves the authenticated webhook occurrence time through callback and retry", async () => {
    const start = Math.floor(Date.now() / 1000) * 1000;
    const now = vi.spyOn(Date, "now").mockReturnValue(start);
    await create();
    captured = true;
    now.mockReturnValue(start + 10_000);
    const body = JSON.stringify({
      event: "payment.captured",
      created_at: start / 1000 + 5,
      payload: { payment: { entity: payment } },
    });
    expect(
      (await request("/api/donations/webhook", body, { "x-razorpay-signature": sign(body) }))
        .status,
    ).toBe(200);
    now.mockReturnValue(start + 100_000);
    const receipt = await (await verify()).json();
    expect(receipt.meta.eventTime).toBe(start / 1000 + 5);
    expect(calls("Donate")).toHaveLength(1);
    expect(calls("Donate")[0]!.body.data[0]!["event_time"]).toBe(start / 1000 + 5);
  });
  it("uses runtime waitUntil delivery without blocking a verified payment response", async () => {
    await create();
    captured = true;
    const tasks: Promise<unknown>[] = [];
    defer = (task) => tasks.push(task);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const originalFetch = fetch;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url.startsWith("https://graph.facebook.com/")) await gate;
        return originalFetch(url, init);
      }),
    );
    const response = await verify();
    expect(response.status).toBe(200);
    expect(tasks).toHaveLength(1);
    expect(
      db.prepare("SELECT state FROM meta_outbox WHERE id='donate:pay_fixture123'").get()?.["state"],
    ).toBe("pending");
    release();
    await Promise.all(tasks);
    expect(calls("Donate")).toHaveLength(1);
  });
  it("expires old events, reclaims abandoned delivery leases and treats permanent provider errors as terminal", async () => {
    await store.consent(consent.consentId);
    const context = await makeMetaContext(
      consent,
      new Request(origin, { headers: { "user-agent": "Fixture" } }),
      origin,
      false,
    );
    const id = crypto.randomUUID();
    await queueMeta(store, context, {
      eventName: "PageView",
      eventId: id,
      eventTime: Math.floor(Date.now() / 1000) - 8 * 86400,
      test: false,
    });
    await flushMeta(store, config);
    expect(providerRequests).toHaveLength(0);
    expect(db.prepare("SELECT result FROM meta_outbox WHERE id=?").get(id)?.["result"]).toBe(
      "expired_or_test_disabled",
    );
    const fresh = crypto.randomUUID();
    await queueMeta(store, context, {
      eventName: "PageView",
      eventId: fresh,
      eventTime: Math.floor(Date.now() / 1000),
      test: false,
    });
    expect(await store.claim(fresh, Date.now(), Date.now() + 1000)).toBe(true);
    expect((await flushMeta(store, config)).sent).toBe(0);
    db.prepare("UPDATE meta_outbox SET lease=0 WHERE id=?").run(fresh);
    metaStatus = 400;
    await flushMeta(store, config);
    expect(db.prepare("SELECT state,payload FROM meta_outbox WHERE id=?").get(fresh)).toMatchObject(
      { state: "dead", payload: "{}" },
    );
  });
  it("pairs backend IDs and values without donor contacts and deduplicates callbacks/webhooks", async () => {
    const initial = await create();
    expect(initial.meta.eventName).toBe("InitiateCheckout");
    expect(calls("InitiateCheckout")[0]!.body.data[0]!["event_id"]).toBe(initial.meta.eventId);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
    captured = true;
    const response = await verify();
    expect(response.status).toBe(200);
    const paid = await response.json();
    expect(paid.amount).toBe(50100);
    expect(paid.meta).toMatchObject({
      eventName: "Donate",
      eventId: "donate:pay_fixture123",
      value: 501,
      test: false,
    });
    const donation = calls("Donate")[0]!;
    expect(calls("Purchase")).toHaveLength(1);
    expect(calls("Purchase")[0]!.body.data).toEqual([
      { ...donation.body.data[0], event_name: "Purchase", event_id: payment.id },
    ]);
    expect(donation.url).toBe("https://graph.facebook.com/v25.0/2202790307779055/events");
    expect(donation.body.data[0]).toMatchObject({
      event_id: paid.meta.eventId,
      event_time: paid.meta.eventTime,
      event_name: "Donate",
      action_source: "website",
      event_source_url: origin + "/donate",
      custom_data: { value: 501, currency: "INR" },
      user_data: {
        fbp: consent.fbp,
        fbc: consent.fbc,
        client_user_agent: "Fixture Browser",
      },
    });
    expect(donation.body.data[0]!["user_data"]).not.toHaveProperty("em");
    expect(donation.body.data[0]!["user_data"]).not.toHaveProperty("ph");
    expect(donation.url).not.toContain(config.token);
    expect(donation.init.headers).toMatchObject({ authorization: "Bearer fixture-meta-token" });
    for (const privateValue of [
      donor.pan,
      donor.address,
      donor.email,
      donor.phone,
      donor.dedication,
      '"cause"',
      '"name"',
    ])
      expect(JSON.stringify(providerRequests)).not.toContain(privateValue);
    await Promise.all([verify(), webhook(), webhook()]);
    await request("/api/donations/status", { token });
    expect(calls("Purchase")).toHaveLength(1);
    expect(calls("Donate")).toHaveLength(1);
    expect(
      db.prepare("SELECT COUNT(*) AS n FROM donations WHERE status='captured'").get()?.["n"],
    ).toBe(1);
    expect(
      db.prepare("SELECT payload,state FROM meta_outbox WHERE id=?").get(paid.meta.eventId),
    ).toMatchObject({ state: "sent", payload: "{}" });
    expect(JSON.stringify(paid)).not.toContain("fixture-meta-token");
  });
  it("suppresses donation tracking without consent and rejects fabricated conversion requests", async () => {
    await create(null);
    captured = true;
    expect((await verify()).status).toBe(200);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
    const forged = await request("/api/meta/events", {
      ...consent,
      eventName: "Donate",
      eventId: crypto.randomUUID(),
      eventTime: Math.floor(Date.now() / 1000),
      value: 99999,
    });
    expect(forged.status).toBe(400);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
  });
  it("never sends test payments to production and supports an explicit Test Events code", async () => {
    mode = "test";
    await create();
    captured = true;
    await verify();
    expect(providerRequests).toHaveLength(0);
    config.testCode = "TEST_FIXTURE";
    await request("/api/donations/status", { token });
    expect(calls("Donate")).toHaveLength(1);
    expect(calls("Donate")[0]!.body.test_event_code).toBe("TEST_FIXTURE");
    expect(calls("Purchase")[0]!.body.test_event_code).toBe("TEST_FIXTURE");
  });
  it("retries transport/rate errors durably with identical time/ID and requires a positive Meta acknowledgement", async () => {
    metaStatus = 429;
    await create();
    captured = true;
    await verify();
    const first = calls("Donate")[0]!.body;
    const firstPurchase = calls("Purchase")[0]!.body;
    expect(
      db.prepare("SELECT state FROM meta_outbox WHERE id='donate:pay_fixture123'").get()?.["state"],
    ).toBe("pending");
    db.prepare("UPDATE meta_outbox SET next_attempt=0").run();
    metaStatus = 200;
    await Promise.all([flushMeta(store, config), flushMeta(store, config)]);
    expect(calls("Donate")).toHaveLength(2);
    expect(calls("Donate")[1]!.body).toEqual(first);
    expect(calls("Purchase")).toHaveLength(2);
    expect(calls("Purchase")[1]!.body).toEqual(firstPurchase);
    expect(
      db.prepare("SELECT state FROM meta_outbox WHERE id='donate:pay_fixture123'").get()?.["state"],
    ).toBe("sent");
    // A JSON 200 without events_received=1 is not accepted as a success.
    const page = await makeMetaContext(
      consent,
      new Request(origin, { headers: { "user-agent": "Fixture" } }),
      origin,
      false,
    );
    await queueMeta(store, page, {
      eventName: "PageView",
      eventId: crypto.randomUUID(),
      eventTime: Math.floor(Date.now() / 1000),
      test: false,
    });
    eventsReceived = 0;
    await flushMeta(store, config);
    expect(
      db.prepare("SELECT COUNT(*) AS n FROM meta_outbox WHERE result='accepted'").get()?.["n"],
    ).toBe(3);
  });
  it("revokes queued data and blocks replay even when a delayed request arrives", async () => {
    metaStatus = 503;
    await create();
    const revoke = await request("/api/meta/consent", { consentId: consent.consentId });
    expect(revoke.status).toBe(200);
    captured = true;
    await verify();
    db.prepare("UPDATE meta_outbox SET next_attempt=0").run();
    metaStatus = 200;
    await flushMeta(store, config);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
    expect(await store.context(String(order["receipt"]))).toBeUndefined();
    const r = await request("/api/meta/events", {
      ...consent,
      eventName: "PageView",
      eventId: crypto.randomUUID(),
      eventTime: Math.floor(Date.now() / 1000),
    });
    expect(await r.json()).toMatchObject({ queued: false, reason: "consent" });
  });
  it("authenticates scheduled retries and recovers a capture missed between ledger commit and enqueue", async () => {
    await create();
    captured = true;
    const realEnqueue = store.enqueue;
    store.enqueue = async () => {
      throw Error("fixture outage");
    };
    const paid = await verify();
    expect(paid.status).toBe(200);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
    store.enqueue = realEnqueue;
    expect((await request("/api/meta/retry", {})).status).toBe(401);
    expect(
      (await request("/api/meta/retry", {}, { authorization: "Bearer fixture-retry-secret" }))
        .status,
    ).toBe(200);
    expect(calls("Donate")).toHaveLength(1);
  });
  it("recovers a partial enqueue without losing or duplicating either event", async () => {
    await create();
    captured = true;
    const enqueue = store.enqueue;
    store.enqueue = async (id, consentId, body) => {
      if (id.startsWith("donate:")) throw Error("interrupted after Purchase");
      await enqueue(id, consentId, body);
    };
    expect((await verify()).status).toBe(200);
    store.enqueue = enqueue;
    expect(await store.captures()).toHaveLength(1);
    const response = await request(
      "/api/meta/retry",
      {},
      { authorization: "Bearer fixture-retry-secret" },
    );
    expect(response.status).toBe(200);
    await verify();
    expect(calls("Purchase")).toHaveLength(1);
    expect(calls("Donate")).toHaveLength(1);
    expect(await store.captures()).toHaveLength(0);
  });
  it("rejects a client-supplied Purchase event", async () => {
    const response = await request("/api/meta/events", {
      ...consent,
      eventName: "Purchase",
      eventId: crypto.randomUUID(),
      eventTime: Math.floor(Date.now() / 1000),
    });
    expect(response.status).toBe(400);
    expect(calls("Purchase")).toHaveLength(0);
  });
  it("retains signature and amount validation before any donation event", async () => {
    await create();
    captured = true;
    const r = await request("/api/donations/verify", {
      token,
      razorpay_order_id: payment.order_id,
      razorpay_payment_id: payment.id,
      razorpay_signature: "0".repeat(64),
    });
    expect(r.status).toBe(401);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
    order["currency"] = "USD";
    expect((await verify()).status).toBe(409);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
  });
});

describe("Page event boundary", () => {
  it("only accepts a real, validated IP from an explicitly trusted ingress", async () => {
    const req = new Request(origin, {
      headers: {
        "user-agent": "Fixture",
        "cf-connecting-ip": "203.0.113.20",
        "x-vercel-forwarded-for": "203.0.113.21",
        "x-forwarded-for": "203.0.113.22",
      },
    });
    expect(
      (await makeMetaContext(consent, req, origin, false)).userData["client_ip_address"],
    ).toBeUndefined();
    expect(
      (await makeMetaContext(consent, req, origin, false, "cloudflare")).userData[
        "client_ip_address"
      ],
    ).toBe("203.0.113.20");
    expect(
      (await makeMetaContext(consent, req, origin, false, "vercel")).userData["client_ip_address"],
    ).toBe("203.0.113.21");
    const invalid = new Request(origin, {
      headers: { "user-agent": "Fixture", "cf-connecting-ip": "not-an-ip" },
    });
    expect(
      (await makeMetaContext(consent, invalid, origin, false, "cloudflare")).userData[
        "client_ip_address"
      ],
    ).toBeUndefined();
  });
  it("validates origin, size, route, parameters and event age, and deduplicates page retries", async () => {
    const page = {
      ...consent,
      eventName: "PageView",
      eventId: crypto.randomUUID(),
      eventTime: Math.floor(Date.now() / 1000),
    };
    expect(
      (await request("/api/meta/events", page, { origin: "https://attacker.example" })).status,
    ).toBe(403);
    expect(
      (await request("/api/meta/events", { ...page, sourceUrl: origin + "/donate?pan=private" }))
        .status,
    ).toBe(400);
    expect(
      (await request("/api/meta/events", { ...page, eventTime: page.eventTime - 600 })).status,
    ).toBe(400);
    expect((await request("/api/meta/events", { ...page, value: 501 })).status).toBe(400);
    for (const path of ["/", "/about", "/food-donation", "/donation-confirmation", "/donate-extra"])
      expect(
        (await request("/api/meta/events", { ...page, sourceUrl: origin + path })).status,
      ).toBe(400);
    expect(
      (
        await request("/api/meta/events", {
          ...page,
          sourceUrl: origin + "/about",
          eventName: "ViewContent",
        })
      ).status,
    ).toBe(400);
    await Promise.all([request("/api/meta/events", page), request("/api/meta/events", page)]);
    expect(calls("PageView")).toHaveLength(1);
    expect((await request("/api/meta/events", "x".repeat(2050))).status).toBe(413);
  });
  it("drops previously queued non-donation pages and strips old contact hashes before retrying", async () => {
    await store.consent(consent.consentId);
    const oldPage = crypto.randomUUID();
    const validPage = crypto.randomUUID();
    const event = {
      event_name: "PageView",
      event_time: Math.floor(Date.now() / 1000),
      action_source: "website",
      user_data: { client_user_agent: "Fixture", em: ["old-email-hash"], ph: ["old-phone-hash"] },
    };
    for (const [id, path] of [
      [oldPage, "/about"],
      [validPage, "/donate"],
    ] as const)
      await store.enqueue(
        id,
        consent.consentId,
        JSON.stringify({
          event: { ...event, event_id: id, event_source_url: origin + path },
          test: false,
        }),
      );
    await flushMeta(store, config);
    expect(providerRequests).toHaveLength(1);
    expect(providerRequests[0]!.body.data[0]).toMatchObject({
      event_id: validPage,
      user_data: { client_user_agent: "Fixture" },
    });
    expect(providerRequests[0]!.body.data[0]!["user_data"]).not.toHaveProperty("em");
    expect(providerRequests[0]!.body.data[0]!["user_data"]).not.toHaveProperty("ph");
    expect(
      db.prepare("SELECT state,result,payload FROM meta_outbox WHERE id=?").get(oldPage),
    ).toMatchObject({ state: "dead", result: "route_disabled", payload: "{}" });
  });
  it("retires a recovered legacy campaign capture without sending it or blocking subsequent recovery", async () => {
    const initial = await create();
    const context = JSON.parse((await store.context(initial.reference))!);
    context.sourceUrl = origin + "/food-donation";
    db.prepare("UPDATE meta_contexts SET payload=? WHERE reference=?").run(
      JSON.stringify(context),
      initial.reference,
    );
    captured = true;
    expect((await verify()).status).toBe(200);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
    expect(
      (await request("/api/meta/retry", {}, { authorization: "Bearer fixture-retry-secret" }))
        .status,
    ).toBe(200);
    expect(calls("Donate")).toHaveLength(0);
    expect(calls("Purchase")).toHaveLength(0);
    expect(
      db.prepare("SELECT state,result FROM meta_outbox WHERE id='donate:pay_fixture123'").get(),
    ).toMatchObject({ state: "dead", result: "route_disabled" });
    expect(await store.captures()).toEqual([]);
  });
});
