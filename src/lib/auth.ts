import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import type { User } from "./types";

export { SESSION_COOKIE_NAME } from "./session-cookie";

// Simple password hashing using Node's built-in scrypt (no extra dependency).
// Stored format: "<salt-hex>:<hash-hex>" — still satisfies `password: string`.
export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(plain, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const hashBuffer = Buffer.from(hash, "hex");
  const candidate = scryptSync(plain, salt, 64);
  if (candidate.length !== hashBuffer.length) return false;
  return timingSafeEqual(candidate, hashBuffer);
}

// Strips the password field before sending a User out over the API.
export function toSafeUser(user: User): Omit<User, "password"> {
  return {
    id: user.id,
    nama_lengkap: user.nama_lengkap,
    email: user.email,
    no_hp: user.no_hp,
    role: user.role,
  };
}
