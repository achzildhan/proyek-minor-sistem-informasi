import type { Field, Booking } from "@/types/booking";

// ─── Mock Data ────────────────────────────────────────────────────────────────
export const FIELDS: Field[] = [
  {
    id: 1,
    name: "Field A – Futsal Premium",
    slots: [
      { time: "07:00", status: "available" },
      { time: "08:00", status: "booked" },
      { time: "09:00", status: "booked" },
      { time: "10:00", status: "available" },
      { time: "11:00", status: "available" },
      { time: "12:00", status: "booked" },
      { time: "13:00", status: "available" },
      { time: "14:00", status: "available" },
      { time: "15:00", status: "booked" },
      { time: "16:00", status: "available" },
      { time: "17:00", status: "booked" },
      { time: "18:00", status: "booked" },
      { time: "19:00", status: "available" },
      { time: "20:00", status: "available" },
      { time: "21:00", status: "booked" },
    ],
  },
  {
    id: 2,
    name: "Field B – Futsal Standard",
    slots: [
      { time: "07:00", status: "booked" },
      { time: "08:00", status: "available" },
      { time: "09:00", status: "available" },
      { time: "10:00", status: "booked" },
      { time: "11:00", status: "booked" },
      { time: "12:00", status: "available" },
      { time: "13:00", status: "booked" },
      { time: "14:00", status: "available" },
      { time: "15:00", status: "available" },
      { time: "16:00", status: "booked" },
      { time: "17:00", status: "available" },
      { time: "18:00", status: "available" },
      { time: "19:00", status: "booked" },
      { time: "20:00", status: "booked" },
      { time: "21:00", status: "available" },
    ],
  },
  {
    id: 3,
    name: "Field C – Futsal Indoor",
    slots: [
      { time: "07:00", status: "available" },
      { time: "08:00", status: "available" },
      { time: "09:00", status: "booked" },
      { time: "10:00", status: "available" },
      { time: "11:00", status: "booked" },
      { time: "12:00", status: "booked" },
      { time: "13:00", status: "available" },
      { time: "14:00", status: "booked" },
      { time: "15:00", status: "available" },
      { time: "16:00", status: "available" },
      { time: "17:00", status: "booked" },
      { time: "18:00", status: "available" },
      { time: "19:00", status: "available" },
      { time: "20:00", status: "booked" },
      { time: "21:00", status: "available" },
    ],
  },
];

// The "demo" date that shows pre-seeded mock booked slots (local date, not UTC)
const _now = new Date();
export const DEMO_DATE = `${_now.getFullYear()}-${String(_now.getMonth() + 1).padStart(2, "0")}-${String(_now.getDate()).padStart(2, "0")}`;

// For any date other than DEMO_DATE, all slots start as available
export function getBaseFields(date: string): Field[] {
  if (date === DEMO_DATE) return FIELDS;
  return FIELDS.map((f) => ({
    ...f,
    slots: f.slots.map((s) => ({ ...s, status: "available" as const })),
  }));
}

export const BOOKINGS: Booking[] = [
  { id: "GSC-0041", customer: "Rafi Ananda", field: "Field A – Futsal Premium", date: "2025-07-11", time: "08:00–09:00", duration: "1h", total: "Rp 150.000", status: "pending" },
  { id: "GSC-0042", customer: "Dewi Kartika", field: "Field B – Futsal Standard", date: "2025-07-11", time: "10:00–12:00", duration: "2h", total: "Rp 220.000", status: "pending" },
  { id: "GSC-0043", customer: "Bima Pratama", field: "Field C – Futsal Indoor", date: "2025-07-11", time: "09:00–10:00", duration: "1h", total: "Rp 130.000", status: "verified" },
  { id: "GSC-0044", customer: "Siti Rahayu", field: "Field A – Futsal Premium", date: "2025-07-11", time: "12:00–13:00", duration: "1h", total: "Rp 150.000", status: "pending" },
  { id: "GSC-0045", customer: "Yoga Purnama", field: "Field B – Futsal Standard", date: "2025-07-11", time: "13:00–15:00", duration: "2h", total: "Rp 220.000", status: "verified" },
  { id: "GSC-0046", customer: "Andi Wijaya", field: "Field C – Futsal Indoor", date: "2025-07-11", time: "17:00–18:00", duration: "1h", total: "Rp 130.000", status: "cancelled" },
];

export const CHART_DATA = [
  { id: "d01", day: "Jun 12", bookings: 8 }, { id: "d02", day: "Jun 13", bookings: 12 }, { id: "d03", day: "Jun 14", bookings: 6 },
  { id: "d04", day: "Jun 15", bookings: 15 }, { id: "d05", day: "Jun 16", bookings: 9 }, { id: "d06", day: "Jun 17", bookings: 18 },
  { id: "d07", day: "Jun 18", bookings: 21 }, { id: "d08", day: "Jun 19", bookings: 14 }, { id: "d09", day: "Jun 20", bookings: 11 },
  { id: "d10", day: "Jun 21", bookings: 7 }, { id: "d11", day: "Jun 22", bookings: 16 }, { id: "d12", day: "Jun 23", bookings: 19 },
  { id: "d13", day: "Jun 24", bookings: 24 }, { id: "d14", day: "Jun 25", bookings: 17 }, { id: "d15", day: "Jun 26", bookings: 13 },
  { id: "d16", day: "Jun 27", bookings: 22 }, { id: "d17", day: "Jun 28", bookings: 28 }, { id: "d18", day: "Jun 29", bookings: 20 },
  { id: "d19", day: "Jun 30", bookings: 25 }, { id: "d20", day: "Jul 1", bookings: 30 }, { id: "d21", day: "Jul 2", bookings: 18 },
  { id: "d22", day: "Jul 3", bookings: 23 }, { id: "d23", day: "Jul 4", bookings: 27 }, { id: "d24", day: "Jul 5", bookings: 15 },
  { id: "d25", day: "Jul 6", bookings: 32 }, { id: "d26", day: "Jul 7", bookings: 35 }, { id: "d27", day: "Jul 8", bookings: 29 },
  { id: "d28", day: "Jul 9", bookings: 26 }, { id: "d29", day: "Jul 10", bookings: 31 }, { id: "d30", day: "Jul 11", bookings: 22 },
];

export const REVENUE_DATA = [
  { id:"r01", day:"Jun 12", rev:1200000 }, { id:"r02", day:"Jun 13", rev:1800000 }, { id:"r03", day:"Jun 14", rev:900000 },
  { id:"r04", day:"Jun 15", rev:2250000 }, { id:"r05", day:"Jun 16", rev:1350000 }, { id:"r06", day:"Jun 17", rev:2700000 },
  { id:"r07", day:"Jun 18", rev:3150000 }, { id:"r08", day:"Jun 19", rev:2100000 }, { id:"r09", day:"Jun 20", rev:1650000 },
  { id:"r10", day:"Jun 21", rev:1050000 }, { id:"r11", day:"Jun 22", rev:2400000 }, { id:"r12", day:"Jun 23", rev:2850000 },
  { id:"r13", day:"Jun 24", rev:3600000 }, { id:"r14", day:"Jun 25", rev:2550000 }, { id:"r15", day:"Jun 26", rev:1950000 },
  { id:"r16", day:"Jun 27", rev:3300000 }, { id:"r17", day:"Jun 28", rev:4200000 }, { id:"r18", day:"Jun 29", rev:3000000 },
  { id:"r19", day:"Jun 30", rev:3750000 }, { id:"r20", day:"Jul 1",  rev:4500000 }, { id:"r21", day:"Jul 2",  rev:2700000 },
  { id:"r22", day:"Jul 3",  rev:3450000 }, { id:"r23", day:"Jul 4",  rev:4050000 }, { id:"r24", day:"Jul 5",  rev:2250000 },
  { id:"r25", day:"Jul 6",  rev:4800000 }, { id:"r26", day:"Jul 7",  rev:5250000 }, { id:"r27", day:"Jul 8",  rev:4350000 },
  { id:"r28", day:"Jul 9",  rev:3900000 }, { id:"r29", day:"Jul 10", rev:4650000 }, { id:"r30", day:"Jul 11", rev:3300000 },
];
