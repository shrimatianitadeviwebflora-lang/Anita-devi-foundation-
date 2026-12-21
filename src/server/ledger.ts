import type { DonationRequest, PaymentStatus } from "../lib/payment";
import type { SQL } from "./donation-store";

export type RecordRow = {
  reference: string;
  fingerprint: string;
  amount: string | number;
  cause: DonationRequest["cause"];
  donor: string;
  created: string | number;
  order_id: string | null;
  payment_id: string | null;
  status: PaymentStatus;
  verified: string | number | null;
  version: string | number;
  mode: string;
};
type Reservation = Pick<RecordRow, "reference" | "mode" | "fingerprint" | "donor" | "cause"> & {
  token_hash: string;
  amount: number;
  created: number;
};
type Field = "token_hash" | "order_id" | "reference";
export type Ledger = {
  lookup(field: Field, value: string, mode: string): Promise<RecordRow | undefined>;
  reserve(data: Reservation): Promise<RecordRow | undefined>;
  bind(ref: string, order: string): Promise<RecordRow | undefined>;
  transition(
    row: RecordRow,
    status: PaymentStatus,
    payment: string | null,
    verified: number | null,
  ): Promise<RecordRow | undefined>;
  hasEvent(id: string): Promise<boolean>;
  recordEvent(id: string, processed: number): Promise<void>;
  claimEmail(id: string, now: number, until: number): Promise<"claimed" | "sent" | "busy">;
  finishEmail(id: string, until: number, processed: number): Promise<void>;
  hit(bucket: string, minute: number): Promise<number>;
};

export function sqliteLedger(sql: SQL): Ledger {
  async function first(stmt: string, ...args: (string | number)[]) {
    return (await sql(stmt, ...args))[0] as RecordRow | undefined;
  }
  return {
    lookup: (field, value, mode) =>
      first("SELECT * FROM donations WHERE " + field + "=? AND mode=?", value, mode),
    reserve: (d) =>
      first(
        `INSERT INTO donations(reference,token_hash,fingerprint,mode,amount,cause,donor,created)
       VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(token_hash) DO NOTHING RETURNING *`,
        d.reference,
        d.token_hash,
        d.fingerprint,
        d.mode,
        d.amount,
        d.cause,
        d.donor,
        d.created,
      ),
    bind: (ref, order) =>
      first(
        "UPDATE donations SET order_id=?,version=version+1 WHERE reference=? AND order_id IS NULL RETURNING *",
        order,
        ref,
      ),
    transition: (row, status, payment, verified) =>
      first(
        `UPDATE donations SET status=?,payment_id=NULLIF(?,''),verified=NULLIF(?,0),version=version+1
       WHERE reference=? AND status!='captured' AND (version=? OR ?=1) RETURNING *`,
        status,
        payment ?? "",
        verified ?? 0,
        row.reference,
        Number(row.version),
        status === "captured" ? 1 : 0,
      ),
    hasEvent: async (id) => !!(await sql("SELECT id FROM donation_events WHERE id=?", id)).length,
    async recordEvent(id, processed) {
      await sql("INSERT OR IGNORE INTO donation_events(id,processed) VALUES(?,?)", id, processed);
    },
    async claimEmail(id, now, until) {
      const claimed = await sql(
        `INSERT INTO donation_events(id,processed) VALUES(?,?)
         ON CONFLICT(id) DO UPDATE SET processed=excluded.processed
         WHERE donation_events.processed BETWEEN ? AND 0 RETURNING id`,
        id,
        -until,
        -now,
      );
      if (claimed.length) return "claimed";
      const [existing] = await sql("SELECT processed FROM donation_events WHERE id=?", id);
      return Number(existing?.["processed"]) > 0 ? "sent" : "busy";
    },
    async finishEmail(id, until, processed) {
      await sql(
        "UPDATE donation_events SET processed=? WHERE id=? AND processed=?",
        processed,
        id,
        -until,
      );
    },
    async hit(bucket, minute) {
      const [hit] = await sql(
        `INSERT INTO donation_limits(bucket,hits,expires) VALUES(?,1,?)
         ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`,
        bucket,
        minute + 2,
      );
      if (Math.random() < 0.02) await sql("DELETE FROM donation_limits WHERE expires<?", minute);
      return Number(hit?.["hits"]);
    },
  };
}
