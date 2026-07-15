import { headers } from "next/headers";

// Server Components can't use relative URLs with fetch(), so we rebuild an
// absolute origin from the incoming request headers to call our own
// Route Handlers. This also guarantees Server Components see the exact
// same in-memory data as the API (Turbopack can otherwise give server
// components and route handlers separate module instances of lib/db.ts).
export async function getBaseUrl(): Promise<string> {
  const h = await headers();
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}
