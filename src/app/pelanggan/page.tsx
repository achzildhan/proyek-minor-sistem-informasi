"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Calendar, CheckCircle, ChevronLeft, ChevronRight, FileText, Upload, X, XCircle } from "lucide-react";
import { DatePicker } from "@/components/shared/DatePicker";
import { DashboardTopBar } from "@/components/shared/DashboardTopBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getMaxDuration, getSlotStatus, OPERATING_HOURS } from "@/lib/schedule";
import type { Booking, Court, StatusPesanan } from "@/lib/types";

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

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const fmtRupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const STATUS_STYLE: Record<StatusPesanan, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  MENUNGGU_VERIFIKASI: "bg-blue-100 text-blue-700",
  LUNAS: "bg-emerald-100 text-emerald-700",
  SELESAI: "bg-[#e8f0fb] text-[#0f2d52]",
};

// Client-side JPG/PNG check happens here; the server re-validates the same
// rule on POST /api/payments so a modified/crafted request can't bypass it.
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png"];

function PaymentUploadForm({
  booking,
  onUploaded,
}: {
  booking: Booking;
  onUploaded: (updated: Booking) => void;
}) {
  const [bank, setBank] = useState("BCA");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setError(null);
    if (f && !ALLOWED_IMAGE_TYPES.includes(f.type)) {
      setError("Hanya file JPG/PNG yang diterima.");
      setFile(null);
      e.target.value = "";
      return;
    }
    setFile(f);
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Pilih foto bukti transfer terlebih dahulu.");
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Hanya file JPG/PNG yang diterima.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const foto_base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Gagal membaca file."));
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking.id, metode_bank: bank, foto_base64 }),
      });
      const json = (await res.json()) as ApiResponse<{ booking: Booking }>;
      if (!res.ok || !json.success || !json.data) {
        setError(json.error ?? "Gagal mengunggah bukti pembayaran.");
        return;
      }
      setFile(null);
      onUploaded(json.data.booking);
    } catch {
      setError("Tidak bisa menghubungi server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-3 pt-3 border-t border-[#e8edf4] space-y-2">
      <p className="text-xs font-semibold text-[#5a6a7e] uppercase tracking-wide">Upload Bukti Pembayaran</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <select
          value={bank}
          onChange={(e) => setBank(e.target.value)}
          className="border border-[#e8edf4] rounded-lg px-2.5 py-2 text-xs text-[#0d1b2a] bg-white focus:outline-none focus:ring-2 focus:ring-[#00c2a8]"
        >
          <option value="BCA">BCA</option>
          <option value="Mandiri">Mandiri</option>
          <option value="BNI">BNI</option>
        </select>
        <input
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleFileChange}
          className="flex-1 text-xs text-[#5a6a7e] file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#e8f0fb] file:text-[#0f2d52] file:cursor-pointer cursor-pointer"
        />
        <button
          onClick={handleSubmit}
          disabled={submitting || !file}
          className="shrink-0 flex items-center justify-center gap-1.5 bg-[#00c2a8] hover:bg-[#00a893] disabled:opacity-50 text-white text-xs font-['Rajdhani'] font-bold px-4 py-2 rounded-lg tracking-wide transition-colors"
        >
          <Upload size={12} />
          {submitting ? "MENGUNGGAH..." : "UPLOAD"}
        </button>
      </div>
      <p className="text-[10px] text-[#aab4c2]">Format yang diterima: JPG atau PNG.</p>
      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle size={12} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function PelangganPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [courts, setCourts] = useState<Court[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"book" | "history">("book");
  const [selectedSlot, setSelectedSlot] = useState<{ court: Court; time: string } | null>(null);
  const [duration, setDuration] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, courtsRes, bookingsRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/courts"),
        fetch("/api/bookings"),
      ]);

      const meJson = (await meRes.json()) as ApiResponse<CurrentUser>;
      const courtsJson = (await courtsRes.json()) as ApiResponse<Court[]>;
      const bookingsJson = (await bookingsRes.json()) as ApiResponse<Booking[]>;

      if (!meJson.success || !meJson.data) throw new Error("Sesi login tidak ditemukan.");
      if (!courtsJson.success || !courtsJson.data) throw new Error(courtsJson.error ?? "Gagal memuat data lapangan.");
      if (!bookingsJson.success || !bookingsJson.data) throw new Error(bookingsJson.error ?? "Gagal memuat data booking.");

      setUser(meJson.data);
      setCourts(courtsJson.data);
      setBookings(bookingsJson.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan tak terduga.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetch-on-mount: state updates happen inside the async body (after
    // awaiting fetch), not synchronously in the effect itself.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const shiftDate = (days: number) => {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() + days);
    setSelectedDate(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    );
  };

  const maxDuration = useMemo(() => {
    if (!selectedSlot) return 1;
    return getMaxDuration(selectedSlot.court.id, selectedDate, selectedSlot.time, bookings);
  }, [selectedSlot, selectedDate, bookings]);

  const myBookings = useMemo(() => {
    if (!user) return [];
    return bookings
      .filter((b) => b.user_id === user.id)
      .sort((a, b) => `${b.tanggal_main}T${b.jam_mulai}`.localeCompare(`${a.tanggal_main}T${a.jam_mulai}`));
  }, [bookings, user]);

  const openSlot = (court: Court, time: string) => {
    setModalError(null);
    setDuration(1);
    setSelectedSlot({ court, time });
  };

  const confirmBooking = async () => {
    if (!selectedSlot || !user) return;
    setSubmitting(true);
    setModalError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          court_id: selectedSlot.court.id,
          tanggal_main: selectedDate,
          jam_mulai: selectedSlot.time,
          durasi: duration,
        }),
      });
      const json = (await res.json()) as ApiResponse<Booking>;
      if (!res.ok || !json.success) {
        setModalError(json.error ?? "Gagal membuat booking.");
        return;
      }
      setSelectedSlot(null);
      setSuccessMessage(`Booking ${selectedSlot.court.nama_lapangan} pada ${selectedDate} jam ${selectedSlot.time} berhasil dibuat.`);
      await loadData();
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch {
      setModalError("Tidak bisa menghubungi server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <DashboardTopBar title="Booking Lapangan" userName={user?.nama_lengkap} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {successMessage && (
          <Alert className="mb-6 border-[#00c2a8]/30 bg-[#00c2a8]/10">
            <CheckCircle className="text-[#00c2a8]" />
            <AlertTitle className="text-[#0f2d52]">Berhasil</AlertTitle>
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-[#e8edf4] rounded-xl p-1 mb-6 w-fit">
          {(
            [
              { key: "book" as const, label: "Booking Lapangan" },
              { key: "history" as const, label: "Riwayat Pesanan" },
            ]
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide transition-colors ${
                activeTab === tab.key ? "bg-[#0f2d52] text-white" : "text-[#5a6a7e] hover:text-[#0f2d52]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle />
            <AlertTitle>Gagal memuat data</AlertTitle>
            <AlertDescription className="flex flex-col gap-2">
              <span>{error}</span>
              <button onClick={loadData} className="w-fit text-xs font-semibold underline">
                Coba lagi
              </button>
            </AlertDescription>
          </Alert>
        )}

        {activeTab === "book" && (
        <>
        {/* Date Picker Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] px-5 py-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-2 text-[#5a6a7e] shrink-0">
            <Calendar size={18} />
            <span className="text-sm font-semibold">Pilih Tanggal</span>
          </div>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <button onClick={() => shiftDate(-1)} className="p-1.5 rounded-lg hover:bg-[#e8edf4] text-[#0f2d52] transition-colors shrink-0">
              <ChevronLeft size={18} />
            </button>
            <DatePicker value={selectedDate} onChange={setSelectedDate} />
            <button onClick={() => shiftDate(1)} className="p-1.5 rounded-lg hover:bg-[#e8edf4] text-[#0f2d52] transition-colors shrink-0">
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="flex items-center gap-4 text-xs shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#00c2a8] inline-block" />
              <span className="text-[#5a6a7e]">Available</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#e53935] inline-block" />
              <span className="text-[#5a6a7e]">Booked</span>
            </span>
          </div>
        </div>

        {loading ? (
          <div className="space-y-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5 space-y-4">
                <Skeleton className="h-6 w-1/3" />
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-15 gap-2">
                  {Array.from({ length: 15 }).map((_, j) => (
                    <Skeleton key={j} className="h-12 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          !error && (
            <div className="space-y-5">
              {courts.map((court) => (
                <div key={court.id} className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden">
                  <div className="px-5 py-3 border-b border-[#e8edf4] flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#0f2d52] flex items-center justify-center text-white text-xs font-['Rajdhani'] font-bold">
                      {court.nama_lapangan.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-['Rajdhani'] font-bold text-[#0d1b2a] text-base leading-tight">
                        {court.nama_lapangan}
                      </h3>
                      <p className="text-xs text-[#5a6a7e]">{fmtRupiah(court.harga_per_jam)} / jam</p>
                    </div>
                  </div>
                  <div className="px-5 py-4">
                    <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-15 gap-2">
                      {OPERATING_HOURS.map((time) => {
                        const status = getSlotStatus(court.id, selectedDate, time, bookings);
                        return (
                          <button
                            key={time}
                            disabled={status === "booked"}
                            onClick={() => openSlot(court, time)}
                            className={`relative group flex flex-col items-center justify-center rounded-lg py-2 px-1 text-xs font-['JetBrains_Mono'] font-medium transition-all border-2 ${
                              status === "available"
                                ? "border-[#00c2a8] bg-[#00c2a8]/10 text-[#007a6a] hover:bg-[#00c2a8] hover:text-white cursor-pointer"
                                : "border-[#fecdd3] bg-[#fff0f0] text-[#e53935] cursor-not-allowed"
                            }`}
                          >
                            <span className="leading-none">{time}</span>
                            {status === "available" ? (
                              <CheckCircle size={10} className="mt-0.5 opacity-70" />
                            ) : (
                              <XCircle size={10} className="mt-0.5 opacity-70" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
              {courts.length === 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-12 text-center text-[#5a6a7e]">
                  Belum ada lapangan yang tersedia.
                </div>
              )}
            </div>
          )
        )}
        </>
        )}

        {activeTab === "history" && !loading && !error && (
          <div className="space-y-4">
            {myBookings.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-12 text-center text-[#5a6a7e]">
                Belum ada riwayat booking.
              </div>
            ) : (
              myBookings.map((b) => {
                const court = courts.find((c) => c.id === b.court_id);
                const endHour = parseInt(b.jam_mulai.split(":")[0], 10) + b.durasi;
                const endTime = `${String(endHour).padStart(2, "0")}:00`;
                return (
                  <div key={b.id} className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <span className="font-['JetBrains_Mono'] text-[11px] bg-[#e8f0fb] text-[#0f2d52] px-2 py-0.5 rounded font-bold">
                          {b.id}
                        </span>
                        <h4 className="font-['Rajdhani'] font-bold text-base text-[#0f2d52] mt-1">
                          {court?.nama_lapangan ?? b.court_id}
                        </h4>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wide ${STATUS_STYLE[b.status_pesanan]}`}
                      >
                        {b.status_pesanan}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div className="bg-[#f4f6f9] rounded-lg p-2.5">
                        <p className="text-[#5a6a7e] mb-0.5">Tanggal</p>
                        <p className="font-bold text-[#0d1b2a] font-['JetBrains_Mono'] text-[11px]">{b.tanggal_main}</p>
                      </div>
                      <div className="bg-[#f4f6f9] rounded-lg p-2.5">
                        <p className="text-[#5a6a7e] mb-0.5">Waktu</p>
                        <p className="font-bold text-[#0d1b2a] font-['JetBrains_Mono'] text-[11px]">
                          {b.jam_mulai}–{endTime}
                        </p>
                      </div>
                      <div className="bg-[#f4f6f9] rounded-lg p-2.5">
                        <p className="text-[#5a6a7e] mb-0.5">Total</p>
                        <p className="font-bold text-[#0d1b2a] font-['JetBrains_Mono'] text-[11px]">{fmtRupiah(b.total_harga)}</p>
                      </div>
                    </div>

                    {b.status_pesanan === "PENDING" && (
                      <PaymentUploadForm
                        booking={b}
                        onUploaded={(updated) => {
                          setBookings((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
                          setSuccessMessage("Bukti pembayaran berhasil diunggah. Menunggu verifikasi admin.");
                          setTimeout(() => setSuccessMessage(null), 5000);
                        }}
                      />
                    )}

                    {(b.status_pesanan === "LUNAS" || b.status_pesanan === "SELESAI") && (
                      <button
                        onClick={() => router.push(`/pelanggan/invoice/${b.id}`)}
                        className="mt-3 w-full flex items-center justify-center gap-2 border border-[#00c2a8] text-[#00c2a8] hover:bg-[#00c2a8] hover:text-white py-2 rounded-lg text-xs font-['Rajdhani'] font-bold tracking-wide transition-all"
                      >
                        <FileText size={13} />
                        Lihat E-Invoice
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === "history" && loading && (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        )}
      </div>

      {/* Booking confirmation modal */}
      {selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0f2d52] px-6 py-4 flex items-center justify-between">
              <h3 className="text-white font-['Rajdhani'] font-bold text-lg">Book This Slot</h3>
              <button onClick={() => setSelectedSlot(null)} className="text-white/60 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="bg-[#f4f6f9] rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#5a6a7e]">Lapangan</span>
                  <span className="font-semibold text-[#0d1b2a]">{selectedSlot.court.nama_lapangan}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#5a6a7e]">Tanggal</span>
                  <span className="font-semibold text-[#0d1b2a]">{selectedDate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#5a6a7e]">Jam Mulai</span>
                  <span className="font-semibold text-[#0d1b2a]">{selectedSlot.time}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#5a6a7e]">Harga</span>
                  <span className="font-semibold text-[#0d1b2a]">{fmtRupiah(selectedSlot.court.harga_per_jam)} / jam</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0d1b2a] mb-2">Durasi (jam)</label>
                <div className="flex gap-2">
                  {[1, 2, 3].map((h) => {
                    const disabled = h > maxDuration;
                    const active = duration === h;
                    return (
                      <button
                        key={h}
                        disabled={disabled}
                        onClick={() => !disabled && setDuration(h)}
                        className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-bold transition-all ${
                          disabled
                            ? "border-[#f0f0f0] bg-[#f8f8f8] text-[#c8c8c8] cursor-not-allowed"
                            : active
                            ? "border-[#00c2a8] bg-[#00c2a8]/10 text-[#00c2a8]"
                            : "border-[#e8edf4] text-[#5a6a7e] hover:border-[#0f2d52]"
                        }`}
                      >
                        {h}h
                      </button>
                    );
                  })}
                </div>
                {maxDuration < 3 && (
                  <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                    <AlertCircle size={12} />
                    Maks {maxDuration} jam &mdash; slot berikutnya sudah dibooking
                  </p>
                )}
              </div>

              {modalError && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-sm text-red-600">
                  <AlertCircle size={14} className="shrink-0" />
                  {modalError}
                </div>
              )}

              <div className="flex justify-between items-center py-3 border-t border-[#e8edf4]">
                <span className="text-[#5a6a7e] font-semibold">Total</span>
                <span className="text-xl font-['Rajdhani'] font-bold text-[#0f2d52]">
                  {fmtRupiah(selectedSlot.court.harga_per_jam * duration)}
                </span>
              </div>

              <button
                onClick={confirmBooking}
                disabled={submitting}
                className="w-full bg-[#00c2a8] hover:bg-[#00a893] disabled:opacity-60 text-white font-['Rajdhani'] font-bold py-3 rounded-lg text-base tracking-wide transition-colors"
              >
                {submitting ? "MEMPROSES..." : "BOOK NOW"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
