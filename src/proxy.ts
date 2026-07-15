import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, parseSessionCookie } from "@/lib/session-cookie";
import type { Role } from "@/lib/types";

// Map route prefix -> role required to access it.
const PROTECTED_PREFIXES: { prefix: string; role: Role }[] = [
  { prefix: "/admin", role: "ADMIN" },
  { prefix: "/owner", role: "OWNER" },
  { prefix: "/pelanggan", role: "PELANGGAN" },
];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const match = PROTECTED_PREFIXES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (!match) return NextResponse.next();

  const session = parseSessionCookie(req.cookies.get(SESSION_COOKIE_NAME)?.value);

  if (!session || session.role !== match.role) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/owner/:path*", "/pelanggan/:path*"],
};
