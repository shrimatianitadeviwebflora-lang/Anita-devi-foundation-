import { createClient } from "@supabase/supabase-js";
import type { Ledger, RecordRow } from "./ledger";

// No browser cookies or user sessions on the privileged payment client.
export function supabaseLedger(url: string, secret: string): Ledger {
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) ||
    !secret ||
    secret.startsWith("sb_publishable_")
  )
    throw Error("Invalid ledger configuration");
  const client = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(6500),
        }),
    },
  });
  const rows = () => client.from("adf_donations");
  const events = () => client.from("adf_donation_events");
  const columns =
    "reference,fingerprint,amount,cause,donor,created,order_id,payment_id,status,verified,version,mode";
  function result<T>({ data, error }: { data: T; error: unknown }) {
    if (error) throw Error("Donation database unavailable");
    return data;
  }
  function first(response: { data: unknown; error: unknown }) {
    return (result(response) as RecordRow[] | null)?.[0];
  }
  return {
    async lookup(field, value, mode) {
      return first(await rows().select(columns).eq(field, value).eq("mode", mode).limit(1));
    },
    async reserve(data) {
      return first(
        await rows()
          .upsert(data, { onConflict: "token_hash", ignoreDuplicates: true })
          .select(columns),
      );
    },
    async bind(ref, order) {
      return first(
        await rows()
          .update({ order_id: order, version: 1 })
          .eq("reference", ref)
          .is("order_id", null)
          .select(columns),
      );
    },
    async transition(row, status, payment, verified) {
      return first(
        await client.rpc("adf_transition", {
          p_reference: row.reference,
          p_version: Number(row.version),
          p_status: status,
          p_payment: payment,
          p_verified: verified,
        }),
      );
    },
    async hasEvent(id) {
      return !!result(await events().select("id").eq("id", id).limit(1))?.length;
    },
    async recordEvent(id, processed) {
      result(
        await events().upsert({ id, processed }, { onConflict: "id", ignoreDuplicates: true }),
      );
    },
    async claimEmail(id, now, until) {
      const { data: state, error } = await client.rpc("adf_claim_donation_email", {
        p_id: id,
        p_now: now,
        p_until: until,
      });
      if (!error) {
        if (state === "claimed" || state === "sent" || state === "busy") return state;
        throw Error("Invalid donation email state");
      }
      const code = (error as { code?: string }).code;
      if (code === "PGRST202" || code === "42883") {
        const existing = result(await events().select("id").eq("id", id).limit(1));
        return existing?.length ? "sent" : "claimed";
      }
      throw Error("Donation database unavailable");
    },
    async finishEmail(id, until, processed) {
      const { error } = await events().update({ processed }).eq("id", id).eq("processed", -until);
      if (!error) return;
      if (processed > 0) {
        result(
          await events().upsert({ id, processed }, { onConflict: "id", ignoreDuplicates: true }),
        );
      }
    },
    async hit(bucket, minute) {
      const count = result(await client.rpc("adf_hit", { p_bucket: bucket, p_minute: minute }));
      if (!Number.isSafeInteger(count) || count < 1) throw Error("Donation counter unavailable");
      return count;
    },
  };
}
