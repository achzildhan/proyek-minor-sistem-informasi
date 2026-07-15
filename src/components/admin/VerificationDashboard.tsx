"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle, ImageOff, ShieldCheck } from "lucide-react";
import { DashboardTopBar } from "@/components/shared/DashboardTopBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { VerificationItem } from "@/app/admin/verifikasi/page";
import type { Booking } from "@/lib/types";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const fmtRupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export function VerificationDashboard({ items }: { items: VerificationItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [approvedIds, setApprovedIds] = useState<string[]>([]);

  const approve = async (booking: Booking) => {
    setApprovingId(booking.id);
    setActionError(null);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status_pesanan: "LUNAS" }),
      });
      const json = (await res.json()) as ApiResponse<Booking>;
      if (!res.ok || !json.success) {
        setActionError(json.error ?? "Gagal menyetujui pembayaran.");
        return;
      }
      setApprovedIds((prev) => [...prev, booking.id]);
      startTransition(() => router.refresh());
    } catch {
      setActionError("Tidak bisa menghubungi server. Coba lagi.");
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <DashboardTopBar title="Verifikasi Pembayaran" />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <ShieldCheck size={20} className="text-[#0f2d52]" />
          <h1 className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52]">Verifikasi Pembayaran</h1>
          <span className="ml-auto text-xs font-bold text-[#5a6a7e] bg-white border border-[#e8edf4] rounded-full px-3 py-1">
            {items.length} menunggu
          </span>
        </div>

        {actionError && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle />
            <AlertTitle>Terjadi kesalahan</AlertTitle>
            <AlertDescription>{actionError}</AlertDescription>
          </Alert>
        )}

        {isPending ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-12 text-center">
            <CheckCircle size={32} className="text-[#00c2a8] mx-auto mb-2" />
            <p className="text-[#5a6a7e] text-sm font-semibold">Tidak ada pembayaran yang perlu diverifikasi.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map(({ booking, court, payment }) => {
              const isApproved = approvedIds.includes(booking.id);
              return (
                <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden">
                  <div className="flex flex-col sm:flex-row">
                    {/* Payment proof photo */}
                    <div className="sm:w-56 shrink-0 bg-[#f4f6f9] flex items-center justify-center border-b sm:border-b-0 sm:border-r border-[#e8edf4]">
                      {payment ? (
                        <img
                          src={payment.foto_bukti_url}
                          alt={`Bukti pembayaran ${booking.id}`}
                          className="w-full h-48 sm:h-full object-contain p-3"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-[#aab4c2] py-10">
                          <ImageOff size={28} />
                          <p className="text-xs">Belum ada bukti bayar</p>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <span className="font-['JetBrains_Mono'] text-[11px] bg-[#e8f0fb] text-[#0f2d52] px-2 py-0.5 rounded font-bold">
                            {booking.id}
                          </span>
                          <h3 className="font-['Rajdhani'] font-bold text-lg text-[#0f2d52] mt-1">
                            {court?.nama_lapangan ?? booking.court_id}
                          </h3>
                        </div>
                        <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded-full uppercase tracking-wide">
                          Menunggu Verifikasi
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4">
                        <div className="bg-[#f4f6f9] rounded-lg p-2.5">
                          <p className="text-[#5a6a7e] mb-0.5">Tanggal</p>
                          <p className="font-bold text-[#0d1b2a]">{booking.tanggal_main}</p>
                        </div>
                        <div className="bg-[#f4f6f9] rounded-lg p-2.5">
                          <p className="text-[#5a6a7e] mb-0.5">Jam</p>
                          <p className="font-bold text-[#0d1b2a] font-['JetBrains_Mono']">
                            {booking.jam_mulai} ({booking.durasi}j)
                          </p>
                        </div>
                        <div className="bg-[#f4f6f9] rounded-lg p-2.5">
                          <p className="text-[#5a6a7e] mb-0.5">Total</p>
                          <p className="font-bold text-[#0d1b2a]">{fmtRupiah(booking.total_harga)}</p>
                        </div>
                        <div className="bg-[#f4f6f9] rounded-lg p-2.5">
                          <p className="text-[#5a6a7e] mb-0.5">Bank</p>
                          <p className="font-bold text-[#0d1b2a]">{payment?.metode_bank ?? "-"}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => approve(booking)}
                        disabled={approvingId === booking.id || isApproved}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#00c2a8] hover:bg-[#00a893] disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide transition-colors"
                      >
                        <CheckCircle size={14} />
                        {isApproved ? "Disetujui" : approvingId === booking.id ? "MEMPROSES..." : "Setujui"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
