"use client";

import { useState } from "react";
import { X, AlertCircle } from "lucide-react";
import type { TimeSlot, Field, BookingOrder } from "@/types/booking";

// ─── Booking Modal ────────────────────────────────────────────────────────────
export function BookingModal({
  slot,
  field,
  date,
  onClose,
  onConfirm,
}: {
  slot: TimeSlot;
  field: Field;
  date: string;
  onClose: () => void;
  onConfirm: (order: BookingOrder) => void;
}) {
  const pricePerHour = field.id === 1 ? 150000 : field.id === 2 ? 110000 : 130000;
  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  // Find the index of the selected slot, then count how many consecutive
  // available slots follow it (including itself) up to a cap of 3.
  const slotIndex = field.slots.findIndex((s) => s.time === slot.time);
  let maxDuration = 0;
  for (let i = slotIndex; i < field.slots.length && i < slotIndex + 3; i++) {
    if (field.slots[i].status === "available") maxDuration++;
    else break;
  }

  const [duration, setDuration] = useState(1);
  const total = pricePerHour * duration;

  // Build the visual slots preview: show the next 3 slots from the selected one
  const previewSlots = field.slots.slice(slotIndex, slotIndex + 3);

  const endHour = parseInt(slot.time.split(":")[0]) + duration;
  const endTime = `${String(endHour).padStart(2, "0")}:00`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-[#0f2d52] px-6 py-4 flex items-center justify-between">
          <h3 className="text-white font-['Rajdhani'] font-bold text-lg">Book This Slot</h3>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="bg-[#f4f6f9] rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#5a6a7e]">Field</span>
              <span className="font-semibold text-[#0d1b2a]">{field.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#5a6a7e]">Date</span>
              <span className="font-semibold text-[#0d1b2a]">{date}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#5a6a7e]">Start Time</span>
              <span className="font-semibold text-[#0d1b2a]">{slot.time}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#5a6a7e]">End Time</span>
              <span className="font-semibold text-[#00c2a8]">{endTime}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#5a6a7e]">Rate</span>
              <span className="font-semibold text-[#0d1b2a]">{fmt(pricePerHour)} / hour</span>
            </div>
          </div>

          {/* Slot availability preview */}
          <div>
            <p className="text-xs font-semibold text-[#5a6a7e] mb-2 uppercase tracking-wide">
              Slot Availability
            </p>
            <div className="flex gap-2">
              {previewSlots.map((s, i) => {
                const withinDuration = i < duration;
                const isBlocked = s.status === "booked";
                return (
                  <div
                    key={s.time}
                    className={`flex-1 rounded-lg py-2 px-1 text-center text-xs font-['JetBrains_Mono'] font-semibold border-2 transition-all ${
                      isBlocked
                        ? "border-[#fecdd3] bg-[#fff0f0] text-[#e53935]"
                        : withinDuration
                        ? "border-[#00c2a8] bg-[#00c2a8]/15 text-[#007a6a]"
                        : "border-[#e8edf4] bg-white text-[#5a6a7e]"
                    }`}
                  >
                    <div>{s.time}</div>
                    <div className="mt-0.5 text-[10px]">
                      {isBlocked ? "booked" : withinDuration ? "selected" : "free"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0d1b2a] mb-2">
              Duration (hours)
            </label>
            <div className="flex gap-2">
              {[1, 2, 3].map((h) => {
                const disabled = h > maxDuration;
                const active = duration === h;
                return (
                <button
                  key={h}
                  disabled={disabled}
                  onClick={() => !disabled && setDuration(h)}
                  title={disabled ? `Jam ${String(parseInt(slot.time) + h - 1).padStart(2,"0")}:00 sudah dipesan` : undefined}
                  className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-bold transition-all flex flex-col items-center gap-0.5 ${
                    disabled
                      ? "border-[#f0f0f0] bg-[#f8f8f8] text-[#c8c8c8] cursor-not-allowed"
                      : active
                      ? "border-[#00c2a8] bg-[#00c2a8]/10 text-[#00c2a8]"
                      : "border-[#e8edf4] text-[#5a6a7e] hover:border-[#0f2d52]"
                  }`}
                >
                  <span>{h}h</span>
                  {disabled && (
                    <span className="text-[10px] font-normal leading-tight">blocked</span>
                  )}
                </button>
                );
              })}
            </div>
            {maxDuration < 3 && (
              <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                <AlertCircle size={12} />
                Max {maxDuration} hour{maxDuration > 1 ? "s" : ""} — next slot is already booked
              </p>
            )}
          </div>
          <div className="flex justify-between items-center py-3 border-t border-[#e8edf4]">
            <div>
              <span className="text-[#5a6a7e] font-semibold block">Total</span>
              <span className="text-xs text-[#5a6a7e]">{slot.time} – {endTime}</span>
            </div>
            <span className="text-xl font-['Rajdhani'] font-bold text-[#0f2d52]">{fmt(total)}</span>
          </div>
          <button
            onClick={() =>
              onConfirm({
                bookingId: `GSC-${String(Math.floor(1000 + Math.random() * 9000))}`,
                field,
                date,
                startTime: slot.time,
                duration,
                pricePerHour,
              })
            }
            className="w-full bg-[#00c2a8] hover:bg-[#00a893] text-white font-['Rajdhani'] font-bold py-3 rounded-lg text-base tracking-wide transition-colors"
          >
            BOOK NOW
          </button>
        </div>
      </div>
    </div>
  );
}
