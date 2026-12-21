import { createBrowserClient } from "@supabase/ssr";

// Imported only by features that need a signed-in browser. Guest donations
// stay on the same-origin API and do not download the browser SDK.
export function createClient() {
  return createBrowserClient(
    import.meta.env["NEXT_PUBLIC_SUPABASE_URL"],
    import.meta.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
  );
}
