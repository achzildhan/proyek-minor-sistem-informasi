// ─── Types ───────────────────────────────────────────────────────────────────
export type Page = "login" | "user" | "home" | "checkout" | "admin" | "analytics" | "invoice";

export interface TimeSlot {
  time: string;
  status: "available" | "booked";
}

export interface Field {
  id: number;
  name: string;
  slots: TimeSlot[];
}

export interface Booking {
  id: string;
  customer: string;
  field: string;
  date: string;
  time: string;
  duration: string;
  total: string;
  status: "pending" | "verified" | "cancelled";
}

export interface BookingOrder {
  bookingId: string;
  field: Field;
  date: string;
  startTime: string;
  duration: number;
  pricePerHour: number;
}

// A submitted booking waiting for admin verification
export interface PendingBooking {
  id: string;
  fieldId: number;
  fieldName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  total: number;
  receiptFile: File;
  receiptURL: string; // object URL for preview
  status: "pending" | "verified" | "cancelled";
}
