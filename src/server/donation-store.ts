// The same parameterized SQLite statements run on local Node and hosted libSQL.
// Each reservation, reconciliation and receipt assignment is one atomic statement.
export type SQL = (
  sql: string,
  ...args: (string | number)[]
) => Promise<Record<string, string | null>[]>;
export async function initialize(sql: SQL) {
  await sql(`CREATE TABLE IF NOT EXISTS donations (
    reference TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, fingerprint TEXT NOT NULL,
    mode TEXT NOT NULL, amount INTEGER NOT NULL, cause TEXT NOT NULL, donor TEXT NOT NULL,
    created INTEGER NOT NULL, order_id TEXT UNIQUE, payment_id TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'created', verified INTEGER, version INTEGER NOT NULL DEFAULT 0,
    CHECK(amount BETWEEN 1000 AND 100000000), CHECK(status != 'captured' OR (payment_id IS NOT NULL AND verified IS NOT NULL))
  )`);
  await sql(
    "CREATE TABLE IF NOT EXISTS donation_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL)",
  );
  await sql(
    "CREATE TABLE IF NOT EXISTS donation_events (id TEXT PRIMARY KEY, processed INTEGER NOT NULL)",
  );
}

type Cell = { value?: string | number };
export function remoteStore(url: string, token: string): SQL {
  const endpoint = new URL(url.replace(/^(?:libsql|turso):/, "https:"));
  if (
    endpoint.protocol !== "https:" ||
    endpoint.username ||
    endpoint.password ||
    endpoint.pathname !== "/" ||
    endpoint.search ||
    endpoint.hash
  )
    throw Error("Database configuration");
  return async (sql, ...params) => {
    const args = params.map((v) => ({
      type: typeof v === "number" ? "integer" : "text",
      value: String(v),
    }));
    const res = await fetch(new URL("/v2/pipeline", endpoint), {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(6000),
      headers: { Authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify({
        requests: [{ type: "execute", stmt: { sql, args } }, { type: "close" }],
      }),
    });
    if (!res.ok) throw Error("Database unavailable");
    const data = (await res.json()) as {
      results: {
        type: string;
        response?: { result: { cols: { name: string }[]; rows: Cell[][] } };
      }[];
    };
    const result = data.results[0]?.response?.result;
    if (!result) throw Error("Database query failed");
    return result.rows.map((row) =>
      Object.fromEntries(
        result.cols.map(({ name }, i) => [
          name,
          row[i]?.value == null ? null : String(row[i]?.value),
        ]),
      ),
    );
  };
}
