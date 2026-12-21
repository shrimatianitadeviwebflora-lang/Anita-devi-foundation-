// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { refreshSession } from "../utils/supabase/middleware";
import { supabaseLedger } from "../server/supabase-ledger";
import type { CookieMethodsServer } from "@supabase/ssr";

vi.mock("@supabase/ssr", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@supabase/ssr")>()),
  createServerClient: (_url: string, _key: string, options: { cookies: CookieMethodsServer }) => ({
    auth: {
      getClaims: async () => {
        const before = await options.cookies.getAll();
        const session = before?.find((c) => c.name === "session");
        options.cookies.setAll!(
          [
            {
              name: "session",
              value: session!.value + "-new",
              options: { path: "/", secure: true },
            },
            { name: "stale", value: "", options: { path: "/", maxAge: 0 } },
          ],
          { pragma: "no-cache" },
        );
      },
    },
  }),
}));

describe("Supabase integration", () => {
  it("isolates rotated cookies between requests and prevents shared caching", async () => {
    await Promise.all(
      ["one", "two"].map(async (name) => {
        const request = new Request("https://example.org/", {
          headers: { cookie: "lang=en; stale=yes; session=" + name },
        });
        const response = await refreshSession(
          request,
          "https://example.supabase.co",
          "public",
          async (next) => {
            expect(next.headers.get("cookie")).toBe("lang=en; session=" + name + "-new");
            return new Response("page", {
              headers: {
                "set-cookie": "theme=dark",
                "vercel-cdn-cache-control": "public, s-maxage=10",
              },
            });
          },
        );
        expect(response.headers.getSetCookie()).toHaveLength(3);
        expect(response.headers.get("cache-control")).toBe("private, no-store");
        expect(response.headers.get("vercel-cdn-cache-control")).toBeNull();
        expect(response.headers.get("pragma")).toBe("no-cache");
      }),
    );
  });
  it("rejects public credentials and unrelated hosts on the donation client", () => {
    expect(() => supabaseLedger("https://example.supabase.co", "sb_publishable_example")).toThrow();
    expect(() => supabaseLedger("https://another.example", "dummy")).toThrow();
  });
});
