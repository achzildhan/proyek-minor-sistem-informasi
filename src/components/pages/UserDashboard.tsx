"use client";

import { useState, useMemo } from "react";
import { Home, BookOpen, User, Menu, Calendar, CheckCircle, FileText, ArrowRight } from "lucide-react";
import type { Field, Page, BookingOrder, PendingBooking } from "@/types/booking";
import { DatePicker } from "@/components/shared/DatePicker";

// ─── PAGE: User Dashboard ─────────────────────────────────────────────────────
export function UserDashboard({
  fields,
  selectedDate,
  setSelectedDate,
  setPage,
  onBook,
  userName,
  submittedBookings,
  onViewInvoice,
}: {
  fields: Field[];
  selectedDate: string;
  setSelectedDate: (d: string) => void;
  setPage: (p: Page) => void;
  onBook: (order: BookingOrder) => void;
  userName: string;
  submittedBookings: PendingBooking[];
  onViewInvoice: (b: PendingBooking) => void;
}) {
  const [activeNav, setActiveNav] = useState<"book" | "history" | "profile">("book");
  const [selectedSlot, setSelectedSlot] = useState<{ fieldId: number; time: string } | null>(null);
  const [duration, setDuration] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const myBookings = submittedBookings;
  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  const navItems = [
    { key: "book" as const, icon: <Home size={16} />, label: "Book a Field" },
    { key: "history" as const, icon: <BookOpen size={16} />, label: "My Booking History" },
    { key: "profile" as const, icon: <User size={16} />, label: "Profile" },
  ];

  // Hitung berapa jam berturutan yang kosong mulai dari slot yang dipilih
  const maxDuration = useMemo(() => {
    if (!selectedSlot) return 1;
    const field = fields.find((f) => f.id === selectedSlot.fieldId);
    if (!field) return 1;
    const idx = field.slots.findIndex((s) => s.time === selectedSlot.time);
    if (idx === -1) return 1;
    let count = 0;
    for (let i = idx; i < field.slots.length; i++) {
      if (field.slots[i].status === "available") count++;
      else break;
    }
    return Math.min(count, 3);
  }, [selectedSlot, fields]);

  const handleSlotClick = (fieldId: number, time: string, status: string) => {
    if (status === "booked") return;
    setSelectedSlot((prev) =>
      prev && prev.fieldId === fieldId && prev.time === time ? null : { fieldId, time }
    );
    setDuration(1);
  };

  const handleBookSelected = () => {
    if (!selectedSlot) return;
    const field = fields.find((f) => f.id === selectedSlot.fieldId);
    if (!field) return;
    const order: BookingOrder = {
      bookingId: `GSC-${Date.now().toString().slice(-5)}`,
      field,
      date: selectedDate,
      startTime: selectedSlot.time,
      duration,
      pricePerHour: 130000,
    };
    onBook(order);
    setPage("checkout");
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-[#0f2d52] flex flex-col transition-transform duration-300 md:translate-x-0 md:static ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ top: "56px" }}
      >
        {/* User profile block */}
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#00c2a8] flex items-center justify-center text-white font-['Rajdhani'] font-bold text-lg shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white font-semibold text-sm truncate">{userName}</p>
              <p className="text-white/40 text-xs">Member</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => { setActiveNav(item.key); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left ${activeNav === item.key ? "bg-[#00c2a8] text-white" : "text-white/60 hover:text-white hover:bg-white/10"}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <div className="bg-white border-b border-[#e8edf4] px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
          <button className="md:hidden text-[#0f2d52]" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <h1 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52]">
              {navItems.find((n) => n.key === activeNav)?.label}
            </h1>
          </div>
          {activeNav === "book" && (
            <DatePicker value={selectedDate} onChange={setSelectedDate} />
          )}
        </div>

        <div className="flex-1 p-4 md:p-6 overflow-y-auto pb-28">
          {/* Book a Field */}
          {activeNav === "book" && (
            <div className="space-y-5">
              <p className="text-xs text-[#5a6a7e] font-semibold">
                Tap an available slot to select it, then tap the floating button to proceed.
              </p>

              {fields.map((field) => (
                <div key={field.id} className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden">
                  <div className="px-5 py-3 border-b border-[#e8edf4] flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#00c2a8]" />
                    <h3 className="font-['Rajdhani'] font-bold text-base text-[#0f2d52]">{field.name}</h3>
                    <span className="ml-auto text-xs text-[#5a6a7e]">
                      {field.slots.filter((s) => s.status === "available").length} slots free
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {field.slots.map((slot) => {
                      const isSelected =
                        selectedSlot?.fieldId === field.id && selectedSlot?.time === slot.time;
                      const isBooked = slot.status === "booked";
                      return (
                        <button
                          key={slot.time}
                          onClick={() => handleSlotClick(field.id, slot.time, slot.status)}
                          disabled={isBooked}
                          className={`relative py-2.5 px-1 rounded-lg text-xs font-bold text-center transition-all border-2 ${
                            isBooked
                              ? "bg-[#f4f6f9] border-[#e8edf4] text-[#c8d3e0] cursor-not-allowed"
                              : isSelected
                              ? "bg-[#0f2d52] border-[#0f2d52] text-white shadow-md scale-[1.05]"
                              : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-400 hover:scale-[1.03]"
                          }`}
                        >
                          {slot.time}
                          {isSelected && (
                            <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-[#00c2a8] rounded-full flex items-center justify-center">
                              <CheckCircle size={9} className="text-white" />
                            </span>
                          )}
                          {isBooked && (
                            <span className="block text-[9px] text-[#c8d3e0] mt-0.5">Booked</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Legend */}
              <div className="flex items-center gap-6 text-xs text-[#5a6a7e] pt-1">
                {[
                  { color: "bg-emerald-100 border-emerald-200", label: "Available" },
                  { color: "bg-[#0f2d52] border-[#0f2d52]", label: "Selected" },
                  { color: "bg-[#f4f6f9] border-[#e8edf4]", label: "Booked" },
                ].map((l) => (
                  <div key={l.label} className="flex items-center gap-1.5">
                    <div className={`w-4 h-4 rounded border-2 ${l.color}`} />
                    <span>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Booking History */}
          {activeNav === "history" && (
            <div className="space-y-4">
              {myBookings.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-12 text-center">
                  <BookOpen size={36} className="text-[#c8d3e0] mx-auto mb-3" />
                  <h3 className="font-['Rajdhani'] font-bold text-lg text-[#0f2d52] mb-1">No bookings yet</h3>
                  <p className="text-[#5a6a7e] text-sm mb-4">Your booking history will appear here once you make a reservation.</p>
                  <button
                    onClick={() => setActiveNav("book")}
                    className="inline-flex items-center gap-2 bg-[#0f2d52] text-white px-5 py-2.5 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide hover:bg-[#1a3f6f] transition-colors"
                  >
                    <Calendar size={14} />
                    Book a Field Now
                  </button>
                </div>
              ) : (
                myBookings.map((b) => (
                  <div key={b.id} className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <span className="font-['JetBrains_Mono'] text-[11px] bg-[#e8f0fb] text-[#0f2d52] px-2 py-0.5 rounded font-bold">{b.id}</span>
                        <h4 className="font-['Rajdhani'] font-bold text-base text-[#0f2d52] mt-1">{b.fieldName}</h4>
                      </div>
                      <span className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wide ${
                        b.status === "pending" ? "bg-amber-100 text-amber-700" :
                        b.status === "verified" ? "bg-emerald-100 text-emerald-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${b.status === "pending" ? "bg-amber-500 animate-pulse" : b.status === "verified" ? "bg-emerald-500" : "bg-red-500"}`} />
                        {b.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs mb-3">
                      {[["Date", b.date], ["Time", `${b.startTime}–${b.endTime}`], ["Total", fmt(b.total)]].map(([l, v]) => (
                        <div key={l} className="bg-[#f4f6f9] rounded-lg p-2.5">
                          <p className="text-[#5a6a7e] mb-0.5">{l}</p>
                          <p className="font-bold text-[#0d1b2a] font-['JetBrains_Mono'] text-[11px]">{v}</p>
                        </div>
                      ))}
                    </div>
                    {b.status === "verified" && (
                      <button
                        onClick={() => { onViewInvoice(b); setPage("invoice"); }}
                        className="w-full flex items-center justify-center gap-2 border border-[#00c2a8] text-[#00c2a8] hover:bg-[#00c2a8] hover:text-white py-2 rounded-lg text-xs font-['Rajdhani'] font-bold tracking-wide transition-all"
                      >
                        <FileText size={13} />
                        Lihat E-Invoice
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Profile */}
          {activeNav === "profile" && (
            <div className="max-w-md mx-auto space-y-5">
              <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-6 text-center">
                <div className="w-20 h-20 rounded-full bg-[#0f2d52] flex items-center justify-center text-white font-['Rajdhani'] font-bold text-4xl mx-auto mb-3">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <h2 className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52]">{userName}</h2>
                <p className="text-[#5a6a7e] text-sm">Member · Gatsu Sport Center</p>
                <div className="flex justify-center gap-6 mt-5">
                  {[["Total Bookings", myBookings.length], ["Verified", myBookings.filter((b) => b.status === "verified").length]].map(([l, v]) => (
                    <div key={String(l)}>
                      <p className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52]">{v}</p>
                      <p className="text-[#5a6a7e] text-xs">{l}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5 space-y-3">
                {[["Full Name", userName], ["Role", "Member"], ["Member Since", "July 2025"]].map(([l, v]) => (
                  <div key={String(l)} className="flex items-center justify-between text-sm">
                    <span className="text-[#5a6a7e]">{l}</span>
                    <span className="font-semibold text-[#0d1b2a]">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Floating Book Button */}
        {activeNav === "book" && selectedSlot && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col sm:flex-row items-center gap-3 bg-[#0f2d52] text-white px-5 py-4 rounded-2xl shadow-2xl border border-white/10 w-[calc(100%-2rem)] max-w-xl">
            {/* Info slot */}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="w-2 h-2 rounded-full bg-[#00c2a8] animate-pulse shrink-0" />
              <span className="text-sm font-semibold truncate">
                {fields.find((f) => f.id === selectedSlot.fieldId)?.name} · {selectedSlot.time}
              </span>
            </div>
            {/* Duration picker */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-white/50 text-xs mr-1">Durasi:</span>
              {[1, 2, 3].map((h) => {
                const disabled = h > maxDuration;
                return (
                  <button
                    key={h}
                    onClick={() => !disabled && setDuration(h)}
                    disabled={disabled}
                    className={`w-9 h-9 rounded-lg text-sm font-['Rajdhani'] font-bold transition-all ${
                      disabled
                        ? "bg-white/5 text-white/20 cursor-not-allowed"
                        : duration === h
                        ? "bg-[#00c2a8] text-white shadow-md scale-105"
                        : "bg-white/10 text-white/70 hover:bg-white/20"
                    }`}
                  >
                    {h}j
                  </button>
                );
              })}
            </div>
            {/* Price */}
            <span className="text-[#00c2a8] font-['Rajdhani'] font-bold text-base shrink-0">
              Rp {(130000 * duration).toLocaleString("id-ID")}
            </span>
            {/* Book button */}
            <button
              onClick={handleBookSelected}
              className="bg-[#00c2a8] hover:bg-[#00a893] text-white px-4 py-2.5 rounded-xl text-sm font-['Rajdhani'] font-bold tracking-wide transition-colors flex items-center gap-1.5 shrink-0"
            >
              <ArrowRight size={14} />
              Book Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
