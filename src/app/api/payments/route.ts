import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { BookingsRepo, PaymentsRepo } from "@/lib/db";

// Only JPG/PNG receipts are accepted. Data URLs look like:
// "data:image/png;base64,...." or "data:image/jpeg;base64,....".
const ALLOWED_IMAGE_DATA_URL = /^data:image\/(jpe?g|png);base64,/i;

// GET /api/payments — list payments, optionally filtered by ?booking_id=
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const bookingId = searchParams.get("booking_id");

  let result = PaymentsRepo.getAll();
  if (bookingId) result = result.filter((p) => p.booking_id === bookingId);

  return apiSuccess(result);
}

// POST /api/payments — upload bukti pembayaran (base64) untuk sebuah booking.
// Body: { bookingId: string, metode_bank: string, foto_base64: string }
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Body harus berupa JSON yang valid.", 400);
  }

  const { bookingId, metode_bank, foto_base64 } = (body ?? {}) as Record<string, unknown>;

  if (typeof bookingId !== "string" || !bookingId.trim()) {
    return apiError("bookingId wajib diisi.", 400);
  }
  if (typeof metode_bank !== "string" || !metode_bank.trim()) {
    return apiError("metode_bank wajib diisi.", 400);
  }
  if (typeof foto_base64 !== "string" || !foto_base64.trim()) {
    return apiError("foto_base64 wajib diisi (foto bukti transfer dalam base64).", 400);
  }
  if (!ALLOWED_IMAGE_DATA_URL.test(foto_base64)) {
    return apiError("Format foto tidak didukung. Hanya file JPG/PNG yang diterima.", 400);
  }

  const booking = BookingsRepo.getById(bookingId);
  if (!booking) return apiError("Booking tidak ditemukan.", 404);

  const payment = PaymentsRepo.create({
    booking_id: bookingId,
    metode_bank,
    foto_bukti_url: foto_base64,
    waktu_upload: new Date().toISOString(),
  });

  const updatedBooking = BookingsRepo.update(bookingId, {
    status_pesanan: "MENUNGGU_VERIFIKASI",
  });

  return apiSuccess({ payment, booking: updatedBooking }, 201);
}
