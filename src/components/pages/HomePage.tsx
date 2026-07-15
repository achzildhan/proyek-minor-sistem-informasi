"use client";

import { useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, CheckCircle, XCircle } from "lucide-react";
import type { Field, TimeSlot, Page, BookingOrder } from "@/types/booking";
import { DatePicker } from "@/components/shared/DatePicker";
import { BookingModal } from "@/components/shared/BookingModal";

// ─── PAGE: Home ───────────────────────────────────────────────────────────────
export function HomePage({
  fields,
  selectedDate,
  setSelectedDate,
  setPage,
  onBook,
}: {
  fields: Field[];
  selectedDate: string;
  setSelectedDate: (d: string) => void;
  setPage: (p: Page) => void;
  onBook: (o: BookingOrder) => void;
}) {
  const [selectedSlot, setSelectedSlot] = useState<{ slot: TimeSlot; field: Field } | null>(null);

  const shiftDate = (days: number) => {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    setSelectedDate(`${y}-${m}-${day}`);
  };


  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      {/* Hero */}
      <div className="relative bg-[#0f2d52] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1400&h=400&fit=crop&auto=format"
          alt="Futsal field aerial view"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative max-w-7xl mx-auto px-4 py-12">
          <p className="text-[#00c2a8] font-['Rajdhani'] font-semibold tracking-widest text-sm mb-2 uppercase">
            Real-Time Availability
          </p>
          <h1 className="text-white font-['Rajdhani'] font-bold text-4xl md:text-5xl leading-tight mb-3">
            Book Your Futsal Field
          </h1>
          <p className="text-white/60 text-base max-w-xl">
            Select a date and pick an available time slot. Instant booking confirmation.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Date Picker Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] px-5 py-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-2 text-[#5a6a7e] shrink-0">
            <Calendar size={18} />
            <span className="text-sm font-semibold">Select Date</span>
          </div>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <button
              onClick={() => shiftDate(-1)}
              className="p-1.5 rounded-lg hover:bg-[#e8edf4] text-[#0f2d52] transition-colors shrink-0"
            >
              <ChevronLeft size={18} />
            </button>
            <DatePicker value={selectedDate} onChange={setSelectedDate} />
            <button
              onClick={() => shiftDate(1)}
              className="p-1.5 rounded-lg hover:bg-[#e8edf4] text-[#0f2d52] transition-colors shrink-0"
            >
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

        {/* Fields Grid */}
        <div className="space-y-5">
          {fields.map((field) => (
            <div
              key={field.id}
              className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden"
            >
              <div className="px-5 py-3 border-b border-[#e8edf4] flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#0f2d52] flex items-center justify-center text-white text-xs font-['Rajdhani'] font-bold">
                  {String.fromCharCode(64 + field.id)}
                </div>
                <div>
                  <h3 className="font-['Rajdhani'] font-bold text-[#0d1b2a] text-base leading-tight">
                    {field.name}
                  </h3>
                  <p className="text-xs text-[#5a6a7e]">
                    {field.slots.filter((s) => s.status === "available").length} slots available
                  </p>
                </div>
              </div>
              <div className="px-5 py-4">
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-15 gap-2">
                  {field.slots.map((slot) => (
                    <button
                      key={slot.time}
                      disabled={slot.status === "booked"}
                      onClick={() => setSelectedSlot({ slot, field })}
                      className={`relative group flex flex-col items-center justify-center rounded-lg py-2 px-1 text-xs font-['JetBrains_Mono'] font-medium transition-all border-2 ${
                        slot.status === "available"
                          ? "border-[#00c2a8] bg-[#00c2a8]/10 text-[#007a6a] hover:bg-[#00c2a8] hover:text-white cursor-pointer"
                          : "border-[#fecdd3] bg-[#fff0f0] text-[#e53935] cursor-not-allowed"
                      }`}
                    >
                      <span className="leading-none">{slot.time}</span>
                      {slot.status === "available" ? (
                        <CheckCircle size={10} className="mt-0.5 opacity-70" />
                      ) : (
                        <XCircle size={10} className="mt-0.5 opacity-70" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedSlot && (
        <BookingModal
          slot={selectedSlot.slot}
          field={selectedSlot.field}
          date={selectedDate}
          onClose={() => setSelectedSlot(null)}
          onConfirm={(order) => {
            setSelectedSlot(null);
            onBook(order);
            setPage("checkout");
          }}
        />
      )}
    </div>
  );
}
