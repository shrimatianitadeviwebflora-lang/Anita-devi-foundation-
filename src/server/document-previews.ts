import { foundationDocuments } from "../content/documents";

const pageCounts = new Map(
  foundationDocuments(false).flatMap((group) =>
    group.documents.map((doc) => [doc.slug, doc.pages] as const),
  ),
);

export async function documentPreview(request: Request, env: unknown): Promise<Response> {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Robots-Tag": "noindex, noimageindex",
  };
  const fail = (status: number) => new Response(null, { status, headers });
  if (request.method !== "POST") return fail(405);
  const site = request.headers.get("sec-fetch-site");
  if ((site && site !== "same-origin") || request.headers.get("x-document-viewer") !== "1")
    return fail(403);
  const match = /^\/api\/documents\/([a-z0-9-]+)\/([1-9]\d?)$/.exec(new URL(request.url).pathname);
  const slug = match?.[1];
  const page = Number(match?.[2]);
  if (!slug || page > (pageCounts.get(slug) ?? 0)) return fail(404);

  const vars = { ...process.env, ...(env as Record<string, string>) };
  const url = vars["NEXT_PUBLIC_SUPABASE_URL"];
  const key = vars["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) || !key) return fail(503);
  try {
    const result = await fetch(new URL("/rest/v1/rpc/adf_document_preview", url), {
      method: "POST",
      headers: {
        apikey: key,
        ...(key.startsWith("sb_secret_") ? {} : { Authorization: "Bearer " + key }),
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ p_slug: slug, p_page: page }),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) return fail(503);
    // PostgREST serializes bytea as a hex string. Accept only rendered WebP pages.
    const hex: unknown = await result.json();
    if (typeof hex !== "string" || !/^\\x52494646[0-9a-f]{8}57454250/.test(hex)) return fail(503);
    const data = new Uint8Array((hex.length - 2) / 2);
    for (let i = 0; i < data.length; i++) {
      data[i] = parseInt(hex.slice(2 + i * 2, 4 + i * 2), 16);
    }
    return new Response(data, { headers: { ...headers, "Content-Type": "image/webp" } });
  } catch {
    return fail(503);
  }
}
