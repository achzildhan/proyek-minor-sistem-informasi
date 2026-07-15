import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { UsersRepo } from "@/lib/db";
import { toSafeUser, verifyPassword } from "@/lib/auth";
import { SESSION_COOKIE_NAME } from "@/lib/session-cookie";

// POST /api/auth/login — Body: { email: string, password: string }
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Body harus berupa JSON yang valid.", 400);
  }

  const { email, password } = (body ?? {}) as Record<string, unknown>;

  if (typeof email !== "string" || !email.trim()) {
    return apiError("email wajib diisi.", 400);
  }
  if (typeof password !== "string" || !password) {
    return apiError("password wajib diisi.", 400);
  }

  const user = UsersRepo.getByEmail(email);
  if (!user || !verifyPassword(password, user.password)) {
    return apiError("Email atau password salah.", 401);
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE_NAME,
    value: JSON.stringify({ userId: user.id, role: user.role }),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  });

  return apiSuccess(toSafeUser(user));
}
