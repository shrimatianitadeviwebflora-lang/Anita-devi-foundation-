import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";

export function createClient(request: Request, url: string, key: string) {
  const cookies = new Map(
    parseCookieHeader(request.headers.get("cookie") ?? "").map(({ name, value }) => [name, value]),
  );
  const pending: string[] = [];
  const headers = new Headers();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => Array.from(cookies, ([name, value]) => ({ name, value })),
      setAll(changes, cacheHeaders) {
        for (const { name, value, options } of changes) {
          if (options.maxAge === 0) cookies.delete(name);
          else cookies.set(name, value);
          pending.push(serializeCookieHeader(name, value, options));
        }
        for (const [name, value] of Object.entries(cacheHeaders)) headers.set(name, value);
      },
    },
  });
  return {
    supabase,
    refreshedRequest() {
      if (!pending.length) return request;
      const next = new Headers(request.headers);
      next.set(
        "cookie",
        Array.from(cookies, ([name, value]) => name + "=" + encodeURIComponent(value)).join("; "),
      );
      return new Request(request, { headers: next });
    },
    finish(response: Response) {
      const next = new Headers(response.headers);
      headers.forEach((value, name) => next.set(name, value));
      for (const cookie of pending) next.append("set-cookie", cookie);
      next.set("cache-control", "private, no-store");
      next.delete("cdn-cache-control");
      next.delete("vercel-cdn-cache-control");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: next,
      });
    },
  };
}
