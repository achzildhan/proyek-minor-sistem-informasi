import { cookies } from "next/headers";
import { apiError, apiSuccess } from "@/lib/api-response";
import { UsersRepo } from "@/lib/db";
import { toSafeUser } from "@/lib/auth";
import { SESSION_COOKIE_NAME, parseSessionCookie } from "@/lib/session-cookie";

// GET /api/auth/me — informasi user yang sedang login (berdasarkan cookie session)
export async function GET() {
  const cookieStore = await cookies();
  const session = parseSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!session) return apiError("Belum login.", 401);

  const user = UsersRepo.getById(session.userId);
  if (!user) return apiError("Belum login.", 401);

  return apiSuccess(toSafeUser(user));
}
