import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { UsersRepo } from "@/lib/db";
import { hashPassword, toSafeUser } from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register — Body: { nama_lengkap, email, no_hp, password }
// Selalu membuat user baru dengan role PELANGGAN.
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Body harus berupa JSON yang valid.", 400);
  }

  const { nama_lengkap, email, no_hp, password } = (body ?? {}) as Record<string, unknown>;

  if (typeof nama_lengkap !== "string" || !nama_lengkap.trim()) {
    return apiError("nama_lengkap wajib diisi.", 400);
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email)) {
    return apiError("email tidak valid.", 400);
  }
  if (typeof no_hp !== "string" || !no_hp.trim()) {
    return apiError("no_hp wajib diisi.", 400);
  }
  if (typeof password !== "string" || password.length < 6) {
    return apiError("password wajib diisi (minimal 6 karakter).", 400);
  }

  if (UsersRepo.getByEmail(email)) {
    return apiError("Email sudah terdaftar.", 409);
  }

  const user = UsersRepo.create({
    nama_lengkap,
    email,
    no_hp,
    password: hashPassword(password),
    role: "PELANGGAN",
  });

  return apiSuccess(toSafeUser(user), 201);
}
