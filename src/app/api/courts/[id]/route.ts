import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { CourtsRepo } from "@/lib/db";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/courts/[id]
export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const court = CourtsRepo.getById(id);
  if (!court) return apiError("Court tidak ditemukan.", 404);
  return apiSuccess(court);
}

// PATCH /api/courts/[id]
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Body harus berupa JSON yang valid.", 400);
  }

  const { nama_lapangan, harga_per_jam, foto_url } = (body ?? {}) as Record<string, unknown>;

  if (nama_lapangan !== undefined && (typeof nama_lapangan !== "string" || !nama_lapangan.trim())) {
    return apiError("nama_lapangan tidak valid.", 400);
  }
  if (harga_per_jam !== undefined && (typeof harga_per_jam !== "number" || harga_per_jam <= 0)) {
    return apiError("harga_per_jam tidak valid.", 400);
  }
  if (foto_url !== undefined && (typeof foto_url !== "string" || !foto_url.trim())) {
    return apiError("foto_url tidak valid.", 400);
  }

  const updated = CourtsRepo.update(id, {
    ...(nama_lapangan !== undefined ? { nama_lapangan: nama_lapangan as string } : {}),
    ...(harga_per_jam !== undefined ? { harga_per_jam: harga_per_jam as number } : {}),
    ...(foto_url !== undefined ? { foto_url: foto_url as string } : {}),
  });

  if (!updated) return apiError("Court tidak ditemukan.", 404);
  return apiSuccess(updated);
}

// DELETE /api/courts/[id]
export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const deleted = CourtsRepo.delete(id);
  if (!deleted) return apiError("Court tidak ditemukan.", 404);
  return apiSuccess({ deleted: true });
}
