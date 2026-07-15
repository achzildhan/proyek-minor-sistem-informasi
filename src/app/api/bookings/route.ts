import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { BookingsRepo, CourtsRepo, UsersRepo } from "@/lib/db";
import { findOverlappingBooking } from "@/lib/schedule";

// GET /api/bookings — list bookings, optionally filtered by ?user_id= or ?court_id=
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user_id");
  const courtId = searchParams.get("court_id");

  let result = BookingsRepo.getAll();
  if (userId) result = result.filter((b) => b.user_id === userId);
  if (courtId) result = result.filter((b) => b.court_id === courtId);

  return apiSuccess(result);
}

// POST /api/bookings — create a new booking
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Body harus berupa JSON yang valid.", 400);
  }

  const { user_id, court_id, tanggal_main, jam_mulai, durasi } = (body ?? {}) as Record<string, unknown>;

  if (typeof user_id !== "string" || !user_id.trim()) {
    return apiError("user_id wajib diisi.", 400);
  }
  if (typeof court_id !== "string" || !court_id.trim()) {
    return apiError("court_id wajib diisi.", 400);
  }
  if (typeof tanggal_main !== "string" || !tanggal_main.trim()) {
    return apiError("tanggal_main wajib diisi (format YYYY-MM-DD).", 400);
  }
  if (typeof jam_mulai !== "string" || !jam_mulai.trim()) {
    return apiError("jam_mulai wajib diisi (format HH:mm).", 400);
  }
  if (typeof durasi !== "number" || durasi <= 0) {
    return apiError("durasi wajib berupa angka positif (jam).", 400);
  }

  const user = UsersRepo.getById(user_id);
  if (!user) return apiError("user_id tidak ditemukan.", 404);

  const court = CourtsRepo.getById(court_id);
  if (!court) return apiError("court_id tidak ditemukan.", 404);

  // Prevent double-booking: reject if another active (non-SELESAI/cancelled)
  // booking for the same court + date already overlaps this time range.
  // Re-reads the current booking list right before creating to keep the
  // race window between the check and the write as small as possible.
  const overlapping = findOverlappingBooking(court_id, tanggal_main, jam_mulai, durasi, BookingsRepo.getAll());
  if (overlapping) {
    return apiError("Slot sudah dipesan", 409);
  }

  const total_harga = court.harga_per_jam * durasi;
  const booking = BookingsRepo.create({
    user_id,
    court_id,
    tanggal_main,
    jam_mulai,
    durasi,
    total_harga,
    status_pesanan: "PENDING",
    qr_code_data: `${court_id}-${user_id}-${tanggal_main.replace(/-/g, "")}-${jam_mulai.replace(":", "")}`,
  });

  return apiSuccess(booking, 201);
}
