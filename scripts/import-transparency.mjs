// Usage: node --env-file=.env scripts/import-transparency.mjs /path/to/certificates
// Requires Poppler (pdftoppm) and cwebp. No files are copied into the web root.
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const directory = process.argv[2];
if (!directory) throw Error("Supply the directory containing the five foundation PDFs");
const files = [
  ["incorporation", "CERTIFICATE OF INCORPORATION.PDF", 1],
  ["ngo-darpan", "NGO Darpan (1).pdf", 3],
  ["pan", "pan certificate.pdf", 1],
  ["section-12a", "ABHCS6171PE20251_signed.pdf", 2],
  ["section-80g", "ABHCS6171PF20251_signed.pdf", 2],
];
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  },
);
const bytea = (buffer) => "\\x" + buffer.toString("hex");
const rows = files.map(([slug, source_name, count]) => {
  const path = join(directory, source_name);
  const original = readFileSync(path);
  const previews = [];
  for (let page = 1; page <= count; page++) {
    const ppm = execFileSync(
      "pdftoppm",
      ["-f", String(page), "-l", String(page), "-singlefile", "-scale-to", "2048", path],
      { maxBuffer: 24 * 1024 * 1024 },
    );
    if (!ppm.length) throw Error("Unable to render " + source_name);
    if (slug === "ngo-darpan" && page === 3) {
      const start = ppm.indexOf("\n255\n");
      if (start < 0 || !ppm.subarray(start + 5).every((value) => value === 255)) {
        throw Error("The Darpan final page has content. Review before updating the viewer.");
      }
      continue;
    }
    const preview = execFileSync("cwebp", ["-quiet", "-q", "89", "-o", "-", "--", "-"], {
      input: ppm,
      maxBuffer: 4 * 1024 * 1024,
    });
    if (preview.toString("ascii", 8, 12) !== "WEBP") throw Error("Invalid page render");
    previews.push(bytea(preview));
  }
  console.log(slug, original.length, "bytes,", previews.length, "preview pages");
  return {
    slug,
    source_name,
    original_pdf: bytea(original),
    previews,
    updated_at: new Date().toISOString(),
  };
});
const { error } = await db.from("adf_transparency_documents").upsert(rows);
if (error) throw Error("Document import failed: " + (error.code || error.message.slice(0, 100)));
for (const row of rows) {
  const { data, error } = await db
    .from("adf_transparency_documents")
    .select("original_pdf,previews")
    .eq("slug", row.slug)
    .single();
  if (
    error ||
    data.original_pdf !== row.original_pdf ||
    JSON.stringify(data.previews) !== JSON.stringify(row.previews)
  )
    throw Error("Verification failed for " + row.slug);
}
console.log("All originals and page previews verified byte for byte.");
