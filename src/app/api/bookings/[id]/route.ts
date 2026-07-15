import { createHash } from "crypto";
import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { BookingsRepo } from "@/lib/db";
import { STATUS_PESANAN_VALUES, type StatusPesanan } from "@/lib/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/bookings/[id]
export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const booking = BookingsRepo.getById(id);
  if (!booking) return apiError("Booking tidak ditemukan.", 404);
  return apiSuccess(booking);
}

// PATCH /api/bookings/[id] — mis. update status_pesanan, jadwal, dsb.
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Body harus berupa JSON yang valid.", 400);
  }

  const { status_pesanan, tanggal_main, jam_mulai, durasi } = (body ?? {}) as Record<string, unknown>;

  if (
    status_pesanan !== undefined &&
    !STATUS_PESANAN_VALUES.includes(status_pesanan as StatusPesanan)
  ) {
    return apiError(`status_pesanan tidak valid. Gunakan salah satu: ${STATUS_PESANAN_VALUES.join(", ")}.`, 400);
  }
  if (tanggal_main !== undefined && typeof tanggal_main !== "string") {
    return apiError("tanggal_main tidak valid.", 400);
  }
  if (jam_mulai !== undefined && typeof jam_mulai !== "string") {
    return apiError("jam_mulai tidak valid.", 400);
  }
  if (durasi !== undefined && (typeof durasi !== "number" || durasi <= 0)) {
    return apiError("durasi tidak valid.", 400);
  }

  const updated = BookingsRepo.update(id, {
    ...(status_pesanan !== undefined ? { status_pesanan: status_pesanan as StatusPesanan } : {}),
    ...(tanggal_main !== undefined ? { tanggal_main: tanggal_main as string } : {}),
    ...(jam_mulai !== undefined ? { jam_mulai: jam_mulai as string } : {}),
    ...(durasi !== undefined ? { durasi: durasi as number } : {}),
    // Approving a booking (-> LUNAS) mints a fresh QR payload — a simple
    // hash of the booking id + approval timestamp — used for the
    // customer's e-invoice/check-in QR code.
    ...(status_pesanan === "LUNAS"
      ? { qr_code_data: createHash("sha256").update(`${id}:${Date.now()}`).digest("hex") }
      : {}),
  });

  if (!updated) return apiError("Booking tidak ditemukan.", 404);
  return apiSuccess(updated);
}
