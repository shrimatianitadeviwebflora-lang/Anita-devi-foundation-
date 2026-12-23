import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { loadEnv } from "vite";

const env = loadEnv("production", process.cwd(), [
  "RAZORPAY_",
  "DONATION_",
  "SUPABASE_SERVICE_ROLE_KEY",
  "META_CAPI_",
]);
const sensitive = Object.entries(env).filter(
  ([name, value]) =>
    /SECRET|TOKEN|DATA_KEY|MAIL_API_KEY|SERVICE_ROLE/.test(name) && value.length >= 8,
);
sensitive.push(["BUILD_SENTINEL", "META_CAPI_BUILD_SENTINEL_NEVER_PUBLIC"]);
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const file = path.join(dir, item.name);
    return item.isDirectory()
      ? files(file)
      : /\.(js|mjs|html|json|map)$/.test(item.name)
        ? [file]
        : [];
  });
}
const targets = files(".output/public");
let failed = false;
for (const file of targets) {
  const content = readFileSync(file, "utf8");
  for (const [name, secret] of sensitive) {
    if (content.includes(secret)) {
      failed = true;
      console.error(`Secret exposure: ${name} in ${file}`);
    }
  }
  if (
    /META_CAPI_ACCESS_TOKEN|SUPABASE_SERVICE_ROLE_KEY|RAZORPAY_KEY_SECRET|DONATION_DATA_KEY/.test(
      content,
    )
  ) {
    failed = true;
    console.error(`Server-only variable reference in ${file}`);
  }
}
if (failed) process.exitCode = 1;
else
  console.log(
    `PASS: ${targets.length} public build files checked; no configured secret values, build sentinel or server credential references found.`,
  );
