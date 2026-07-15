"use client";

import { CheckCircle, ChevronLeft, Download } from "lucide-react";
import type { PendingBooking } from "@/types/booking";
import { Logo } from "@/components/shared/Logo";
import { QRCode } from "@/components/shared/QRCode";

// ─── PAGE: E-Invoice ──────────────────────────────────────────────────────────
export function InvoicePage({
  booking,
  userName,
  allVerified,
  onSelect,
}: {
  booking: PendingBooking | null;
  userName: string;
  allVerified: PendingBooking[];
  onSelect: (b: PendingBooking) => void;
}) {
  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
  const pricePerHour = booking ? Math.round(booking.total / booking.duration) : 130000;
  const qrString = booking
    ? `${booking.id}-${userName.toUpperCase().replace(/\s/g, "")}-${booking.date.replace(/-/g, "")}-${booking.startTime.replace(":", "")}`
    : null;
  const issuedDate = booking
    ? new Date(booking.date).toLocaleDateString("en-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : null;

  // Pilih invoice dari daftar jika belum ada booking aktif
  if (!booking) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex items-start justify-center py-10 px-4">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <p className="text-[#00c2a8] font-['Rajdhani'] font-semibold tracking-widest text-xs uppercase mb-1">E-Invoice</p>
            <h1 className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52]">Pilih Booking Terverifikasi</h1>
            <p className="text-[#5a6a7e] text-sm mt-1">Hanya booking yang sudah diverifikasi oleh admin yang dapat dicetak sebagai invoice.</p>
          </div>
          {allVerified.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-[#e8edf4] p-12 text-center">
              <CheckCircle size={36} className="text-[#c8d3e0] mx-auto mb-3" />
              <h3 className="font-['Rajdhani'] font-bold text-lg text-[#0f2d52] mb-1">Belum ada booking verified</h3>
              <p className="text-[#5a6a7e] text-sm">Invoice hanya tersedia setelah admin memverifikasi pembayaran kamu.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {allVerified.map((b) => (
                <button key={b.id} onClick={() => onSelect(b)}
                  className="w-full bg-white rounded-xl shadow-sm border border-[#e8edf4] hover:border-[#00c2a8] hover:shadow-md transition-all p-4 text-left group">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="font-['JetBrains_Mono'] text-[11px] bg-[#e8f0fb] text-[#0f2d52] px-2 py-0.5 rounded font-bold">{b.id}</span>
                    <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-wide flex items-center gap-1">
                      <CheckCircle size={9} />Verified
                    </span>
                  </div>
                  <p className="font-['Rajdhani'] font-bold text-base text-[#0f2d52]">{b.fieldName}</p>
                  <div className="flex items-center gap-3 text-xs text-[#5a6a7e] mt-1">
                    <span>{b.date}</span>
                    <span>·</span>
                    <span className="font-['JetBrains_Mono']">{b.startTime}–{b.endTime}</span>
                    <span>·</span>
                    <span className="font-bold text-[#0f2d52]">{fmt(b.total)}</span>
                  </div>
                  <p className="text-xs text-[#00c2a8] font-semibold mt-2 group-hover:underline">Lihat Invoice →</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-[#e8edf4]">
          {/* Header */}
          <div className="bg-[#0f2d52] px-8 pt-8 pb-6">
            <Logo size="lg" light />
            <div className="mt-4 flex items-start justify-between">
              <div>
                <p className="text-white/40 text-xs font-semibold tracking-widest uppercase">E-Invoice</p>
                <p className="font-['JetBrains_Mono'] text-white font-bold text-lg tracking-widest mt-0.5">
                  #{booking.id}
                </p>
              </div>
              <div className="text-right">
                <p className="text-white/40 text-xs">Issued</p>
                <p className="text-white text-sm font-semibold">{booking.date}</p>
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
                ["Customer", userName],
                ["Field", booking.fieldName],
                ["Date", issuedDate ?? booking.date],
                ["Time Slot", `${booking.startTime} – ${booking.endTime} (${booking.duration} jam)`],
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
                ["Field Rate", fmt(pricePerHour) + " / jam"],
                ["Duration", `${booking.duration} jam`],
                ["Service Fee", "Rp 0"],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between">
                  <span className="text-[#5a6a7e]">{l}</span>
                  <span className="text-[#0d1b2a]">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-[#e8edf4]">
              <span className="font-bold text-[#0d1b2a]">Total Paid</span>
              <span className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52]">{fmt(booking.total)}</span>
            </div>
          </div>

          {/* QR Code */}
          <div className="px-8 py-7 bg-[#f4f6f9] text-center">
            <p className="text-xs text-[#5a6a7e] font-semibold tracking-widest uppercase mb-4">
              Scan for Check-In Verification
            </p>
            <div className="flex justify-center">
              <div className="p-3 bg-white rounded-xl shadow-md border border-[#e8edf4] inline-block">
                <QRCode size={160} />
              </div>
            </div>
            <p className="text-xs text-[#5a6a7e] mt-4 font-['JetBrains_Mono'] break-all">{qrString}</p>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 bg-[#0f2d52] text-center">
            <p className="text-white/50 text-xs">Gatsu Sport Center · Jl. Olahraga No. 12, Jakarta · (021) 5550-1234</p>
            <p className="text-white/30 text-xs mt-1">Thank you for booking with us!</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between px-1">
          <button onClick={() => onSelect(null as unknown as PendingBooking)}
            className="flex items-center gap-1.5 text-sm text-[#5a6a7e] font-semibold hover:text-[#0f2d52] transition-colors">
            <ChevronLeft size={14} />
            Semua Invoice
          </button>
          <button className="flex items-center gap-2 text-sm text-[#0f2d52] font-semibold hover:text-[#00c2a8] transition-colors">
            <Download size={14} />
            Download Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
