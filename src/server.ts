import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

function applyPublicHtmlCacheHeaders(request: Request, response: Response): Response {
  if (request.method !== "GET" || response.status !== 200) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) return response;
  const pathname = new URL(request.url).pathname;
  if (pathname.startsWith("/api/") || pathname.startsWith("/_serverFn")) return response;
  if (response.headers.has("cache-control") || response.headers.has("set-cookie")) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set("cache-control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const pathname = new URL(request.url).pathname;
      if (pathname.startsWith("/api/documents/")) {
        const { documentPreview } = await import("./server/document-previews");
        return documentPreview(request, env);
      }
      if (pathname.startsWith("/api/donations/") || pathname.startsWith("/api/meta/")) {
        const { donationApi } = await import("./server/donations");
        const execution = ctx as { waitUntil?: (task: Promise<unknown>) => void } | undefined;
        return donationApi(request, env, execution?.waitUntil?.bind(execution));
      }
      const handler = await getServerEntry();
      // Keep public pages cacheable and skip session work for anonymous donors.
      if (
        /(?:^|;\s*)sb-[a-z0-9]+-auth-token(?:\.\d+)?=/.test(request.headers.get("cookie") ?? "")
      ) {
        const vars = { ...process.env, ...(env as Record<string, string>) };
        const url = vars["NEXT_PUBLIC_SUPABASE_URL"];
        const key = vars["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];
        if (url && key) {
          const { refreshSession } = await import("./utils/supabase/middleware");
          return await refreshSession(request, url, key, async (current) =>
            normalizeCatastrophicSsrResponse(await handler.fetch(current, env, ctx)),
          );
        }
      }
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      return applyPublicHtmlCacheHeaders(request, normalized);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
