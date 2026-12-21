import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import type { SQL } from "./donation-store";

export function localStore() {
  mkdirSync(".donations", { recursive: true, mode: 0o700 });
  const path = ".donations/key";
  if (!existsSync(path))
    writeFileSync(path, randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
  const db = new DatabaseSync(".donations/ledger.sqlite");
  db.exec("PRAGMA busy_timeout=5000");
  return { sql: sqlite(db), key: readFileSync(path, "utf8").trim() };
}
export function sqlite(db: DatabaseSync): SQL {
  return async (statement, ...params) =>
    db
      .prepare(statement)
      .all(...params)
      .map((row) =>
        Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === null ? null : String(v)])),
      );
}
