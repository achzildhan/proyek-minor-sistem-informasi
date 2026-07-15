import { cookies } from "next/headers";
import { apiSuccess } from "@/lib/api-response";
import { SESSION_COOKIE_NAME } from "@/lib/session-cookie";

// POST /api/auth/logout — hapus cookie session
export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  return apiSuccess({ loggedOut: true });
}
