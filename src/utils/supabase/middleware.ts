import { createClient } from "./server";

export async function refreshSession(
  request: Request,
  url: string,
  key: string,
  next: (request: Request) => Promise<Response>,
) {
  const client = createClient(request, url, key);
  // Verify with Supabase and let the SSR client rotate expired cookies.
  // Authorization for any private route must independently require valid claims.
  await client.supabase.auth.getClaims();
  return client.finish(await next(client.refreshedRequest()));
}
