import { randomUUID } from "crypto";
import { hashPassword } from "./auth";
import type { Booking, Court, Payment, User } from "./types";

// ─── In-memory "tables" ───────────────────────────────────────────────────────
// NOTE: This is module-level state only. It resets whenever the server
// process restarts (or on every hot-reload in dev). It is NOT a real
// database — good enough for prototyping the API before wiring a real DB.

let users: User[] = [];
let courts: Court[] = [];
let bookings: Booking[] = [];
let payments: Payment[] = [];

function seed() {
  courts = [
    {
      id: "court-1",
      nama_lapangan: "Lapangan A - Futsal Premium",
      harga_per_jam: 150000,
      foto_url: "https://images.unsplash.com/photo-1574629810360-7efbbe195018",
    },
    {
      id: "court-2",
      nama_lapangan: "Lapangan B - Futsal Standard",
      harga_per_jam: 110000,
      foto_url: "https://images.unsplash.com/photo-1552667466-07770ae110d0",
    },
    {
      id: "court-3",
      nama_lapangan: "Lapangan C - Futsal Indoor",
      harga_per_jam: 130000,
      foto_url: "https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9",
    },
  ];

  users = [
    {
      id: "user-admin-1",
      nama_lengkap: "Admin Gatsu",
      email: "admin@gatsu.com",
      no_hp: "081200000001",
      password: hashPassword("admin123"),
      role: "ADMIN",
    },
    {
      id: "user-pelanggan-1",
      nama_lengkap: "Rafi Ananda",
      email: "rafi@example.com",
      no_hp: "081200000002",
      password: hashPassword("pelanggan123"),
      role: "PELANGGAN",
    },
    {
      id: "user-owner-1",
      nama_lengkap: "Owner Gatsu",
      email: "owner@gatsu.com",
      no_hp: "081200000003",
      password: hashPassword("owner123"),
      role: "OWNER",
    },
  ];

  bookings = [
    {
      id: "booking-1",
      user_id: "user-pelanggan-1",
      court_id: "court-1",
      tanggal_main: "2026-07-16",
      jam_mulai: "08:00",
      durasi: 1,
      total_harga: 150000,
      status_pesanan: "PENDING",
      qr_code_data: "booking-1-user-pelanggan-1-20260716-0800",
    },
    {
      id: "booking-2",
      user_id: "user-pelanggan-1",
      court_id: "court-2",
      tanggal_main: "2026-07-17",
      jam_mulai: "10:00",
      durasi: 2,
      total_harga: 220000,
      status_pesanan: "MENUNGGU_VERIFIKASI",
      qr_code_data: "booking-2-user-pelanggan-1-20260717-1000",
    },
    {
      id: "booking-3",
      user_id: "user-pelanggan-1",
      court_id: "court-3",
      tanggal_main: "2026-07-10",
      jam_mulai: "18:00",
      durasi: 1,
      total_harga: 130000,
      status_pesanan: "SELESAI",
      qr_code_data: "booking-3-user-pelanggan-1-20260710-1800",
    },
  ];

  payments = [];
}

seed();

// ─── Generic id helper ────────────────────────────────────────────────────────
function newId(prefix: string): string {
  return `${prefix}-${randomUUID()}`;
}

// ─── Courts CRUD ──────────────────────────────────────────────────────────────
export const CourtsRepo = {
  getAll(): Court[] {
    return courts;
  },
  getById(id: string): Court | undefined {
    return courts.find((c) => c.id === id);
  },
  create(input: Omit<Court, "id">): Court {
    const court: Court = { id: newId("court"), ...input };
    courts.push(court);
    return court;
  },
  update(id: string, patch: Partial<Omit<Court, "id">>): Court | undefined {
    const court = courts.find((c) => c.id === id);
    if (!court) return undefined;
    Object.assign(court, patch);
    return court;
  },
  delete(id: string): boolean {
    const before = courts.length;
    courts = courts.filter((c) => c.id !== id);
    return courts.length < before;
  },
};

// ─── Users CRUD ───────────────────────────────────────────────────────────────
export const UsersRepo = {
  getAll(): User[] {
    return users;
  },
  getById(id: string): User | undefined {
    return users.find((u) => u.id === id);
  },
  getByEmail(email: string): User | undefined {
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  create(input: Omit<User, "id">): User {
    const user: User = { id: newId("user"), ...input };
    users.push(user);
    return user;
  },
  update(id: string, patch: Partial<Omit<User, "id">>): User | undefined {
    const user = users.find((u) => u.id === id);
    if (!user) return undefined;
    Object.assign(user, patch);
    return user;
  },
  delete(id: string): boolean {
    const before = users.length;
    users = users.filter((u) => u.id !== id);
    return users.length < before;
  },
};

// ─── Bookings CRUD ────────────────────────────────────────────────────────────
export const BookingsRepo = {
  getAll(): Booking[] {
    return bookings;
  },
  getById(id: string): Booking | undefined {
    return bookings.find((b) => b.id === id);
  },
  create(input: Omit<Booking, "id">): Booking {
    const booking: Booking = { id: newId("booking"), ...input };
    bookings.push(booking);
    return booking;
  },
  update(id: string, patch: Partial<Omit<Booking, "id">>): Booking | undefined {
    const booking = bookings.find((b) => b.id === id);
    if (!booking) return undefined;
    Object.assign(booking, patch);
    return booking;
  },
  delete(id: string): boolean {
    const before = bookings.length;
    bookings = bookings.filter((b) => b.id !== id);
    return bookings.length < before;
  },
};

// ─── Payments CRUD ────────────────────────────────────────────────────────────
export const PaymentsRepo = {
  getAll(): Payment[] {
    return payments;
  },
  getById(id: string): Payment | undefined {
    return payments.find((p) => p.id === id);
  },
  create(input: Omit<Payment, "id">): Payment {
    const payment: Payment = { id: newId("payment"), ...input };
    payments.push(payment);
    return payment;
  },
  update(id: string, patch: Partial<Omit<Payment, "id">>): Payment | undefined {
    const payment = payments.find((p) => p.id === id);
    if (!payment) return undefined;
    Object.assign(payment, patch);
    return payment;
  },
  delete(id: string): boolean {
    const before = payments.length;
    payments = payments.filter((p) => p.id !== id);
    return payments.length < before;
  },
};
