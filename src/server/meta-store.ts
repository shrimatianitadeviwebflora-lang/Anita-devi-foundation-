import { createClient } from "@supabase/supabase-js";
import type { SQL } from "./donation-store";

export type QueuedMeta = {
  id: string;
  consent_id: string;
  payload: string;
  attempts: number;
};
export type MetaStore = {
  prune(since: number): Promise<void>;
  captures(): Promise<
    { reference: string; payment_id: string; amount: number; verified: number; mode: string }[]
  >;
  consent(id: string): Promise<boolean>;
  revoke(id: string): Promise<void>;
  saveContext(ref: string, consent: string, payload: string): Promise<void>;
  context(ref: string): Promise<string | undefined>;
  enqueue(id: string, consent: string, payload: string): Promise<void>;
  due(now: number): Promise<QueuedMeta[]>;
  claim(id: string, now: number, until: number): Promise<boolean>;
  finish(
    id: string,
    lease: number,
    state: "sent" | "pending" | "dead",
    next: number,
    code: string,
  ): Promise<void>;
};

export async function sqliteMetaStore(sql: SQL): Promise<MetaStore> {
  await sql(
    "CREATE TABLE IF NOT EXISTS meta_consents (id TEXT PRIMARY KEY, revoked INTEGER NOT NULL DEFAULT 0)",
  );
  await sql(
    "CREATE TABLE IF NOT EXISTS meta_contexts (reference TEXT PRIMARY KEY, consent_id TEXT NOT NULL, payload TEXT NOT NULL)",
  );
  await sql(`CREATE TABLE IF NOT EXISTS meta_outbox (
    id TEXT PRIMARY KEY, consent_id TEXT NOT NULL, payload TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt INTEGER NOT NULL DEFAULT 0, lease INTEGER NOT NULL DEFAULT 0, result TEXT NOT NULL DEFAULT ''
  )`);
  return {
    async prune(since) {
      await sql(
        "DELETE FROM meta_contexts WHERE reference IN (SELECT reference FROM donations WHERE COALESCE(verified,created)<?)",
        since,
      );
    },
    async captures() {
      return (await sql(
        `SELECT d.reference,d.payment_id,d.amount,d.verified,d.mode FROM donations d
        JOIN meta_contexts c ON c.reference=d.reference JOIN meta_consents s ON s.id=c.consent_id
        WHERE d.status='captured' AND s.revoked=0 AND d.verified>?
        AND NOT EXISTS(SELECT 1 FROM meta_outbox o WHERE o.id='donate:' || d.payment_id) LIMIT 10`,
        Date.now() - 7 * 86400_000,
      )) as unknown as Awaited<ReturnType<MetaStore["captures"]>>;
    },
    async consent(id) {
      await sql("INSERT OR IGNORE INTO meta_consents(id) VALUES(?)", id);
      const [row] = await sql("SELECT revoked FROM meta_consents WHERE id=?", id);
      return Number(row?.["revoked"]) === 0;
    },
    async revoke(id) {
      await sql(
        "INSERT INTO meta_consents(id,revoked) VALUES(?,1) ON CONFLICT(id) DO UPDATE SET revoked=1",
        id,
      );
      await sql("DELETE FROM meta_contexts WHERE consent_id=?", id);
      await sql(
        "UPDATE meta_outbox SET state='dead',payload='{}',result='consent_revoked' WHERE consent_id=?",
        id,
      );
    },
    async saveContext(ref, consent, payload) {
      await sql(
        `INSERT INTO meta_contexts(reference,consent_id,payload)
        SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM meta_consents WHERE id=? AND revoked=0)
        ON CONFLICT(reference) DO NOTHING`,
        ref,
        consent,
        payload,
        consent,
      );
    },
    async context(ref) {
      const [row] = await sql(
        `SELECT c.payload FROM meta_contexts c JOIN meta_consents s ON s.id=c.consent_id
        WHERE c.reference=? AND s.revoked=0`,
        ref,
      );
      return row?.["payload"] ?? undefined;
    },
    async enqueue(id, consent, payload) {
      await sql(
        `INSERT INTO meta_outbox(id,consent_id,payload)
        SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM meta_consents WHERE id=? AND revoked=0)
        ON CONFLICT(id) DO NOTHING`,
        id,
        consent,
        payload,
        consent,
      );
    },
    async due(now) {
      return (await sql(
        `SELECT o.id,o.consent_id,o.payload,o.attempts FROM meta_outbox o
        JOIN meta_consents s ON s.id=o.consent_id WHERE s.revoked=0 AND o.state='pending'
        AND o.next_attempt<=? AND o.lease<=? ORDER BY o.next_attempt LIMIT 10`,
        now,
        now,
      )) as unknown as QueuedMeta[];
    },
    async claim(id, now, until) {
      return !!(
        await sql(
          `UPDATE meta_outbox SET lease=?,attempts=attempts+1
        WHERE id=? AND state='pending' AND lease<=? AND next_attempt<=?
        AND EXISTS(SELECT 1 FROM meta_consents WHERE id=consent_id AND revoked=0) RETURNING id`,
          until,
          id,
          now,
          now,
        )
      ).length;
    },
    async finish(id, lease, state, next, code) {
      await sql(
        `UPDATE meta_outbox SET state=?,next_attempt=?,lease=0,result=?,
        payload=CASE WHEN ?='pending' THEN payload ELSE '{}' END
        WHERE id=? AND lease=? AND state='pending'`,
        state,
        next,
        code,
        state,
        id,
        lease,
      );
    },
  };
}

export function supabaseMetaStore(url: string, key: string): MetaStore {
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, redirect: "error", signal: AbortSignal.timeout(6500) }),
    },
  });
  function checked<T>({ data, error }: { data: T; error: unknown }): T {
    if (error) throw Error("Tracking database unavailable");
    return data;
  }
  async function rpc(name: string, args: Record<string, unknown>) {
    return checked(await client.rpc(name, args));
  }
  return {
    async prune(since) {
      await rpc("adf_meta_prune", { p_since: since });
    },
    captures: async () =>
      (await rpc("adf_meta_captures", { p_since: Date.now() - 7 * 86400_000 })) as Awaited<
        ReturnType<MetaStore["captures"]>
      >,
    consent: async (id) => (await rpc("adf_meta_consent", { p_id: id })) === true,
    async revoke(id) {
      await rpc("adf_meta_revoke", { p_id: id });
    },
    async saveContext(ref, consent, payload) {
      await rpc("adf_meta_context", { p_reference: ref, p_consent: consent, p_payload: payload });
    },
    async context(ref) {
      return (await rpc("adf_meta_read_context", { p_reference: ref })) as string | undefined;
    },
    async enqueue(id, consent, payload) {
      await rpc("adf_meta_enqueue", { p_id: id, p_consent: consent, p_payload: payload });
    },
    async due(now) {
      return (await rpc("adf_meta_due", { p_now: now })) as QueuedMeta[];
    },
    claim: async (id, now, until) =>
      (await rpc("adf_meta_claim", { p_id: id, p_now: now, p_until: until })) === true,
    async finish(id, lease, state, next, code) {
      await rpc("adf_meta_finish", {
        p_id: id,
        p_lease: lease,
        p_state: state,
        p_next: next,
        p_result: code,
      });
    },
  };
}
