// @vitest-environment node
import { it, expect, afterEach, vi } from "vitest";
import { documentPreview } from "../server/document-previews";
import { foundationDocuments } from "../content/documents";

const env = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "sb_secret_test",
};
function preview(path: string, method = "POST", site = "same-origin") {
  return documentPreview(
    new Request("https://example.org/api/documents/" + path, {
      method,
      headers: { "x-document-viewer": "1", "sec-fetch-site": site },
    }),
    env,
  );
}
afterEach(() => vi.unstubAllGlobals());

it("rejects direct navigation, external sites, original PDFs and unknown pages before any database access", async () => {
  const upstream = vi.fn();
  vi.stubGlobal("fetch", upstream);
  expect((await preview("pan/1", "GET")).status).toBe(405);
  expect((await preview("pan/1", "POST", "cross-site")).status).toBe(403);
  expect(
    (
      await documentPreview(
        new Request("https://example.org/api/documents/pan/1", { method: "POST" }),
        env,
      )
    ).status,
  ).toBe(403);
  for (const path of [
    "pan/0",
    "pan/2",
    "ngo-darpan/3",
    "incorporation/original.pdf",
    "other/1",
    "section-80g/3",
  ]) {
    expect((await preview(path)).status).toBe(404);
  }
  expect(upstream).not.toHaveBeenCalled();
});
it("only returns WebP previews and never forwards the original or server errors", async () => {
  const upstream = vi
    .fn()
    .mockResolvedValueOnce(Response.json("\\x255044462d"))
    .mockResolvedValueOnce(new Response("sensitive server error", { status: 500 }))
    .mockResolvedValueOnce(Response.json("\\x524946460000000057454250"));
  vi.stubGlobal("fetch", upstream);
  for (let i = 0; i < 2; i++) {
    const failure = await preview("section-12a/1");
    expect(failure.status).toBe(503);
    expect(await failure.text()).toBe("");
  }
  const res = await preview("section-80g/2");
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toBe("image/webp");
  expect(res.headers.get("cache-control")).toContain("no-store");
  expect(res.headers.has("content-disposition")).toBe(false);
  expect(upstream.mock.lastCall?.[0].pathname).toBe("/rest/v1/rpc/adf_document_preview");
  expect(JSON.parse(upstream.mock.lastCall?.[1].body)).toEqual({
    p_slug: "section-80g",
    p_page: 2,
  });
});
it("lists the same five records and eight nonblank pages in both languages", () => {
  const catalog = (hi: boolean) =>
    foundationDocuments(hi).flatMap((group) => group.documents.map((d) => [d.slug, d.pages]));
  expect(catalog(true)).toEqual(catalog(false));
  expect(catalog(false)).toEqual([
    ["incorporation", 1],
    ["ngo-darpan", 2],
    ["pan", 1],
    ["section-12a", 2],
    ["section-80g", 2],
  ]);
});
