import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { CourtsRepo } from "@/lib/db";

// GET /api/courts — list all courts
export async function GET() {
  return apiSuccess(CourtsRepo.getAll());
}

// POST /api/courts — create a new court
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Body harus berupa JSON yang valid.", 400);
  }

  const { nama_lapangan, harga_per_jam, foto_url } = (body ?? {}) as Record<string, unknown>;

  if (typeof nama_lapangan !== "string" || !nama_lapangan.trim()) {
    return apiError("nama_lapangan wajib diisi.", 400);
  }
  if (typeof harga_per_jam !== "number" || harga_per_jam <= 0) {
    return apiError("harga_per_jam wajib berupa angka positif.", 400);
  }
  if (typeof foto_url !== "string" || !foto_url.trim()) {
    return apiError("foto_url wajib diisi.", 400);
  }

  const court = CourtsRepo.create({ nama_lapangan, harga_per_jam, foto_url });
  return apiSuccess(court, 201);
}
