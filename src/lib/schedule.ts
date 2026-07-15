import type { Booking, StatusPesanan } from "./types";

// Operating hours for every court: 07:00 .. 21:00 (matches the original
// mock schedule from the Fase 1 UI migration).
export const OPERATING_HOURS: string[] = Array.from(
  { length: 15 },
  (_, i) => `${String(i + 7).padStart(2, "0")}:00`
);

// Statuses that mean the slot is already occupied and cannot be booked again.
const BLOCKING_STATUSES: StatusPesanan[] = ["PENDING", "MENUNGGU_VERIFIKASI", "LUNAS"];

function hourOf(time: string): number {
  return parseInt(time.split(":")[0], 10);
}

export function isSlotBlockedByBooking(time: string, booking: Booking): boolean {
  if (!BLOCKING_STATUSES.includes(booking.status_pesanan)) return false;
  const slotHour = hourOf(time);
  const startHour = hourOf(booking.jam_mulai);
  return slotHour >= startHour && slotHour < startHour + booking.durasi;
}

export type SlotStatus = "available" | "booked";

export function getSlotStatus(
  courtId: string,
  date: string,
  time: string,
  bookings: Booking[]
): SlotStatus {
  const blocked = bookings.some(
    (b) => b.court_id === courtId && b.tanggal_main === date && isSlotBlockedByBooking(time, b)
  );
  return blocked ? "booked" : "available";
}

// Given a chosen start time, how many consecutive free hours follow it
// (capped at 3, matching the original UI's max duration).
export function getMaxDuration(
  courtId: string,
  date: string,
  startTime: string,
  bookings: Booking[]
): number {
  const startIdx = OPERATING_HOURS.indexOf(startTime);
  if (startIdx === -1) return 0;
  let count = 0;
  for (let i = startIdx; i < OPERATING_HOURS.length && i < startIdx + 3; i++) {
    if (getSlotStatus(courtId, date, OPERATING_HOURS[i], bookings) === "available") count++;
    else break;
  }
  return count;
}

// Do two [start, start+duration) hour ranges overlap?
export function timeRangesOverlap(
  aStart: string,
  aDuration: number,
  bStart: string,
  bDuration: number
): boolean {
  const aStartH = hourOf(aStart);
  const aEndH = aStartH + aDuration;
  const bStartH = hourOf(bStart);
  const bEndH = bStartH + bDuration;
  return aStartH < bEndH && bStartH < aEndH;
}

// Find an existing booking for the same court + date whose time range
// overlaps the requested one and whose status isn't SELESAI (completed) or
// cancelled — i.e. a booking that still "occupies" the slot.
export function findOverlappingBooking(
  courtId: string,
  date: string,
  jamMulai: string,
  durasi: number,
  bookings: Booking[],
  excludeBookingId?: string
): Booking | undefined {
  return bookings.find(
    (b) =>
      b.id !== excludeBookingId &&
      b.court_id === courtId &&
      b.tanggal_main === date &&
      b.status_pesanan !== "SELESAI" &&
      timeRangesOverlap(jamMulai, durasi, b.jam_mulai, b.durasi)
  );
}
