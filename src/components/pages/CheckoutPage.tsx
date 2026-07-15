"use client";

import { useState } from "react";
import { CheckCircle, Upload } from "lucide-react";
import type { BookingOrder, PendingBooking, Page } from "@/types/booking";

// ─── PAGE: Checkout ────────────────────────────────────────────────────────────
export function CheckoutPage({
  order,
  setPage,
  onSubmit,
}: {
  order: BookingOrder | null;
  setPage: (p: Page) => void;
  onSubmit: (booking: PendingBooking) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  // Derive display values from order, or fall back to defaults if accessed directly
  const fieldName = order?.field.name ?? "Field A – Futsal Premium";
  const bookingId = order?.bookingId ?? "GSC-0047";
  const duration = order?.duration ?? 1;
  const pricePerHour = order?.pricePerHour ?? 150000;
  const total = pricePerHour * duration;
  const startTime = order?.startTime ?? "15:00";

  const endHour = parseInt(startTime.split(":")[0]) + duration;
  const endTime = `${String(endHour).padStart(2, "0")}:00`;

  const dateStr = order?.date ?? new Date().toISOString().split("T")[0];
  const displayDate = new Date(dateStr + "T00:00:00").toLocaleDateString("en-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 text-center max-w-md w-full">
          <div className="w-16 h-16 rounded-full bg-[#00c2a8]/15 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-[#00c2a8]" />
          </div>
          <h2 className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52] mb-2">
            Payment Proof Submitted!
          </h2>
          <p className="text-[#5a6a7e] text-sm mb-6">
            Your booking for <strong>{fieldName}</strong> on{" "}
            <strong>{displayDate}</strong> at <strong>{startTime}–{endTime}</strong> is
            under verification. You will receive a confirmation once the admin approves your payment.
          </p>
          <div className="bg-[#f4f6f9] rounded-xl p-4 text-left space-y-2 text-sm mb-6">
            <div className="flex justify-between">
              <span className="text-[#5a6a7e]">Booking ID</span>
              <span className="font-['JetBrains_Mono'] font-bold text-[#0f2d52] text-xs">{bookingId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a7e]">Total Paid</span>
              <span className="font-bold text-[#0f2d52]">{fmt(total)}</span>
            </div>
          </div>
          <button
            onClick={() => setPage("home")}
            className="w-full bg-[#0f2d52] hover:bg-[#1a3f6f] text-white font-['Rajdhani'] font-bold py-3 rounded-xl tracking-wide transition-colors"
          >
            BACK TO HOME
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="font-['Rajdhani'] font-bold text-3xl text-[#0f2d52] mb-1">Checkout</h1>
        <p className="text-[#5a6a7e] text-sm mb-6">Complete your payment to confirm the booking.</p>

        {/* Order Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden mb-5">
          <div className="bg-[#0f2d52] px-5 py-3">
            <h2 className="text-white font-['Rajdhani'] font-bold text-base tracking-wide">ORDER SUMMARY</h2>
          </div>
          <div className="px-5 py-5 space-y-3">
            {[
              ["Booking ID", bookingId],
              ["Field", fieldName],
              ["Date", displayDate],
              ["Time Slot", `${startTime} – ${endTime} (${duration} hour${duration > 1 ? "s" : ""})`],
              ["Rate", `${fmt(pricePerHour)} / hour`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm gap-4">
                <span className="text-[#5a6a7e] shrink-0">{label}</span>
                <span className="font-semibold text-[#0d1b2a] text-right">{value}</span>
              </div>
            ))}
            <div className="border-t border-[#e8edf4] pt-3 flex justify-between items-center">
              <span className="font-bold text-[#0d1b2a]">Total Payment</span>
              <span className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52]">{fmt(total)}</span>
            </div>
          </div>
        </div>

        {/* Bank Transfer */}
        <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden mb-5">
          <div className="px-5 py-4 border-b border-[#e8edf4]">
            <h2 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a] tracking-wide">
              BANK TRANSFER DETAILS
            </h2>
            <p className="text-xs text-[#5a6a7e] mt-0.5">
              Transfer exactly <strong className="text-[#0f2d52]">{fmt(total)}</strong> to one of the accounts below
            </p>
          </div>
          <div className="px-5 py-4 space-y-4">
            {[
              { bank: "BCA", account: "1234 5678 90", holder: "Gatsu Sport Center" },
              { bank: "Mandiri", account: "9876 5432 10", holder: "Gatsu Sport Center" },
              { bank: "BNI", account: "5544 3322 11", holder: "PT Gatsu Sport" },
            ].map(({ bank, account, holder }) => (
              <div
                key={bank}
                className="flex items-center justify-between p-3 bg-[#f4f6f9] rounded-lg"
              >
                <div>
                  <p className="text-xs text-[#5a6a7e] mb-0.5">{bank}</p>
                  <p className="font-['JetBrains_Mono'] font-bold text-[#0f2d52] text-base tracking-widest">
                    {account}
                  </p>
                  <p className="text-xs text-[#5a6a7e]">{holder}</p>
                </div>
                <button
                  onClick={() => navigator.clipboard?.writeText(account.replace(/\s/g, ""))}
                  className="text-xs text-[#00c2a8] font-semibold hover:underline"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Upload Receipt */}
        <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-[#e8edf4]">
            <h2 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a] tracking-wide">
              UPLOAD PAYMENT RECEIPT
            </h2>
          </div>
          <div className="px-5 py-5">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                dragOver
                  ? "border-[#00c2a8] bg-[#00c2a8]/5"
                  : file
                  ? "border-[#00c2a8] bg-[#00c2a8]/5"
                  : "border-[#c8d3e0] hover:border-[#0f2d52] hover:bg-[#f4f6f9]"
              }`}
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <input
                id="file-input"
                type="file"
                className="hidden"
                accept="image/*,.pdf"
                onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
              />
              {file ? (
                <div className="space-y-1">
                  <CheckCircle size={32} className="text-[#00c2a8] mx-auto" />
                  <p className="font-semibold text-[#0d1b2a] text-sm">{file.name}</p>
                  <p className="text-xs text-[#5a6a7e]">{(file.size / 1024).toFixed(1)} KB</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="text-xs text-[#e53935] hover:underline mt-1"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload size={32} className="text-[#c8d3e0] mx-auto" />
                  <p className="font-semibold text-[#0d1b2a] text-sm">
                    Drag & drop your receipt here
                  </p>
                  <p className="text-xs text-[#5a6a7e]">
                    or click to browse — JPG, PNG, PDF accepted
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            if (!file || !order) return;
            const url = URL.createObjectURL(file);
            onSubmit({
              id: bookingId,
              fieldId: order.field.id,
              fieldName: order.field.name,
              date: order.date,
              startTime,
              endTime,
              duration,
              total,
              receiptFile: file,
              receiptURL: url,
              status: "pending",
            });
            setSubmitted(true);
          }}
          disabled={!file || !order}
          className={`w-full py-3.5 rounded-xl font-['Rajdhani'] font-bold text-lg tracking-wide transition-all ${
            file && order
              ? "bg-[#0f2d52] hover:bg-[#1a3f6f] text-white shadow-lg"
              : "bg-[#e8edf4] text-[#aab4c2] cursor-not-allowed"
          }`}
        >
          SUBMIT PAYMENT PROOF
        </button>
      </div>
    </div>
  );
}
