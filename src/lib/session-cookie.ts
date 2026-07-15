import type { Role } from "./types";

// Kept dependency-free (no `crypto`) so this can be safely imported from
// Edge-runtime code such as middleware.ts.
export const SESSION_COOKIE_NAME = "gatsu_session";

export interface SessionPayload {
  userId: string;
  role: Role;
}

const VALID_ROLES: Role[] = ["PELANGGAN", "ADMIN", "OWNER"];

export function parseSessionCookie(value: string | undefined | null): SessionPayload | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Partial<SessionPayload>;
    if (
      parsed &&
      typeof parsed.userId === "string" &&
      typeof parsed.role === "string" &&
      VALID_ROLES.includes(parsed.role as Role)
    ) {
      return { userId: parsed.userId, role: parsed.role as Role };
    }
    return null;
  } catch {
    return null;
  }
}
