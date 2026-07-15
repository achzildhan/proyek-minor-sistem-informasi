// ─── Data Model (sesuai PRD) ─────────────────────────────────────────────────

export type Role = "PELANGGAN" | "ADMIN" | "OWNER";

export interface User {
  id: string;
  nama_lengkap: string;
  email: string;
  no_hp: string;
  password: string;
  role: Role;
}

export interface Court {
  id: string;
  nama_lapangan: string;
  harga_per_jam: number;
  foto_url: string;
}

export type StatusPesanan = "PENDING" | "MENUNGGU_VERIFIKASI" | "LUNAS" | "SELESAI";
export const STATUS_PESANAN_VALUES: StatusPesanan[] = [
  "PENDING",
  "MENUNGGU_VERIFIKASI",
  "LUNAS",
  "SELESAI",
];

export interface Booking {
  id: string;
  user_id: string;
  court_id: string;
  tanggal_main: string; // format: YYYY-MM-DD
  jam_mulai: string; // format: HH:mm
  durasi: number; // dalam jam
  total_harga: number;
  status_pesanan: StatusPesanan;
  qr_code_data: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  metode_bank: string;
  foto_bukti_url: string;
  waktu_upload: string; // ISO datetime string
}
