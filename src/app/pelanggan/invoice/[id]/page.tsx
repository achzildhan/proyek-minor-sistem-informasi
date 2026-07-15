"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { AlertCircle, ChevronLeft, Download } from "lucide-react";
import { DashboardTopBar } from "@/components/shared/DashboardTopBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Booking, Court } from "@/lib/types";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface CurrentUser {
  id: string;
  nama_lengkap: string;
  role: string;
}

const fmtRupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const PAID_STATUSES = ["LUNAS", "SELESAI"];

export default function InvoicePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [court, setCourt] = useState<Court | null>(null);
  const [user, setUser] = useState<CurrentUser | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, bookingRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch(`/api/bookings/${params.id}`),
      ]);
      const meJson = (await meRes.json()) as ApiResponse<CurrentUser>;
      const bookingJson = (await bookingRes.json()) as ApiResponse<Booking>;

      if (!meJson.success || !meJson.data) throw new Error("Sesi login tidak ditemukan.");
      if (!bookingJson.success || !bookingJson.data) {
        throw new Error(bookingJson.error ?? "Booking tidak ditemukan.");
      }
      if (bookingJson.data.user_id !== meJson.data.id) {
        throw new Error("Anda tidak memiliki akses ke invoice ini.");
      }

      const courtRes = await fetch(`/api/courts/${bookingJson.data.court_id}`);
      const courtJson = (await courtRes.json()) as ApiResponse<Court>;

      setUser(meJson.data);
      setBooking(bookingJson.data);
      setCourt(courtJson.data ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan tak terduga.");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    // Fetch-on-mount: state updates happen inside the async body (after
    // awaiting fetch), not synchronously in the effect itself.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const endHour = booking ? parseInt(booking.jam_mulai.split(":")[0], 10) + booking.durasi : 0;
  const endTime = `${String(endHour).padStart(2, "0")}:00`;

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <div className="print:hidden">
        <DashboardTopBar title="E-Invoice" userName={user?.nama_lengkap} />
      </div>

      <div className="max-w-md mx-auto px-4 py-10">
        <button
          onClick={() => router.push("/pelanggan")}
          className="print:hidden flex items-center gap-1.5 text-sm text-[#5a6a7e] font-semibold hover:text-[#0f2d52] transition-colors mb-4"
        >
          <ChevronLeft size={14} />
          Kembali ke Riwayat Pesanan
        </button>

        {loading && (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-52 w-full" />
          </div>
        )}

        {!loading && error && (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Gagal memuat invoice</AlertTitle>
            <AlertDescription className="flex flex-col gap-2">
              <span>{error}</span>
              <button onClick={load} className="w-fit text-xs font-semibold underline">
                Coba lagi
              </button>
            </AlertDescription>
          </Alert>
        )}

        {!loading && !error && booking && !PAID_STATUSES.includes(booking.status_pesanan) && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#e8edf4] p-10 text-center">
            <AlertCircle size={32} className="text-amber-500 mx-auto mb-3" />
            <h3 className="font-['Rajdhani'] font-bold text-lg text-[#0f2d52] mb-1">Invoice belum tersedia</h3>
            <p className="text-[#5a6a7e] text-sm">
              Booking ini berstatus <strong>{booking.status_pesanan}</strong>. Invoice akan tersedia setelah
              pembayaran diverifikasi oleh admin.
            </p>
          </div>
        )}

        {!loading && !error && booking && court && PAID_STATUSES.includes(booking.status_pesanan) && (
          <>
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-[#e8edf4]">
              {/* Header */}
              <div className="bg-[#0f2d52] px-8 pt-8 pb-6">
                <div className="flex items-center gap-2 font-['Rajdhani'] font-bold text-xl">
                  <div className="w-7 h-7 rounded bg-[#00c2a8] flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-black leading-none">GS</span>
                  </div>
                  <span className="text-white">
                    GATSU <span className="text-[#00c2a8]">SPORT</span>
                  </span>
                </div>
                <div className="mt-4 flex items-start justify-between">
                  <div>
                    <p className="text-white/40 text-xs font-semibold tracking-widest uppercase">E-Invoice</p>
                    <p className="font-['JetBrains_Mono'] text-white font-bold text-lg tracking-widest mt-0.5">
                      #{booking.id}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/40 text-xs">Tanggal Main</p>
                    <p className="text-white text-sm font-semibold">{booking.tanggal_main}</p>
                  </div>
                </div>
              </div>

              {/* PAID stamp */}
              <div className="relative bg-[#f8fffe] border-b border-[#e8edf4] px-8 py-5">
                <div className="absolute right-6 top-4 rotate-[-12deg]">
                  <div className="border-4 border-[#00c2a8] rounded-lg px-4 py-1.5 opacity-90">
                    <span className="font-['Rajdhani'] font-black text-2xl text-[#00c2a8] tracking-widest">PAID</span>
                  </div>
                </div>
                <div className="space-y-2.5 text-sm">
                  {[
                    ["Customer", user?.nama_lengkap ?? "-"],
                    ["Lapangan", court.nama_lapangan],
                    ["Waktu", `${booking.jam_mulai} \u2013 ${endTime} (${booking.durasi} jam)`],
                    ["Status", booking.status_pesanan],
                  ].map(([l, v]) => (
                    <div key={l} className="flex justify-between gap-4">
                      <span className="text-[#5a6a7e]">{l}</span>
                      <span className="font-semibold text-[#0d1b2a] text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing */}
              <div className="px-8 py-5 bg-white border-b border-[#e8edf4]">
                <div className="space-y-2 text-sm mb-3">
                  {[
                    ["Harga Sewa", `${fmtRupiah(court.harga_per_jam)} / jam`],
                    ["Durasi", `${booking.durasi} jam`],
                  ].map(([l, v]) => (
                    <div key={l} className="flex justify-between">
                      <span className="text-[#5a6a7e]">{l}</span>
                      <span className="text-[#0d1b2a]">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-[#e8edf4]">
                  <span className="font-bold text-[#0d1b2a]">Total Dibayar</span>
                  <span className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52]">
                    {fmtRupiah(booking.total_harga)}
                  </span>
                </div>
              </div>

              {/* QR Code */}
              <div className="px-8 py-7 bg-[#f4f6f9] text-center">
                <p className="text-xs text-[#5a6a7e] font-semibold tracking-widest uppercase mb-4">
                  Scan untuk Verifikasi Check-In
                </p>
                <div className="flex justify-center">
                  <div className="p-3 bg-white rounded-xl shadow-md border border-[#e8edf4] inline-block">
                    <QRCodeSVG value={booking.qr_code_data} size={160} />
                  </div>
                </div>
                <p className="text-xs text-[#5a6a7e] mt-4 font-['JetBrains_Mono'] break-all">
                  {booking.qr_code_data}
                </p>
              </div>

              {/* Footer */}
              <div className="px-8 py-4 bg-[#0f2d52] text-center">
                <p className="text-white/50 text-xs">Gatsu Sport Center &middot; Jl. Olahraga No. 12, Jakarta</p>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="print:hidden mt-4 w-full flex items-center justify-center gap-2 bg-[#0f2d52] hover:bg-[#1a3f6f] text-white py-3 rounded-xl font-['Rajdhani'] font-bold tracking-wide transition-colors"
            >
              <Download size={16} />
              DOWNLOAD INVOICE
            </button>
          </>
        )}
      </div>
    </div>
  );
}
