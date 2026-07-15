"use client";

import { useState, useRef } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

// ─── Date Picker ──────────────────────────────────────────────────────────────
const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export function DatePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (d: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"day" | "month" | "year">("day");
  const ref = useRef<HTMLDivElement>(null);

  // Parse selected date in local time
  const sel = new Date(value + "T00:00:00");
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

  // Calendar view month (may differ from selected)
  const [calYear, setCalYear] = useState(sel.getFullYear());
  const [calMonth, setCalMonth] = useState(sel.getMonth());

  // Sync calendar view when value changes externally (arrow buttons)
  const prevValue = useRef(value);
  if (prevValue.current !== value) {
    prevValue.current = value;
    const d = new Date(value + "T00:00:00");
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
  }


  // Build calendar grid
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const fmt = (y: number, m: number, d: number) =>
    `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;

  const shiftMonth = (delta: number) => {
    let m = calMonth + delta;
    let y = calYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setCalMonth(m);
    setCalYear(y);
  };

  const displayLabel = sel.toLocaleDateString("en-ID", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });

  const yearRange = Array.from({ length: 12 }, (_, i) => calYear - 5 + i);

  return (
    <div
      className="relative flex-1"
      ref={ref}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      {/* Trigger */}
      <button
        onClick={() => { setOpen((v) => !v); setView("day"); }}
        className="w-full flex items-center justify-between gap-2 border border-[#e8edf4] rounded-lg px-3 py-2 text-sm text-[#0d1b2a] bg-[#f4f6f9] hover:border-[#00c2a8] hover:bg-white transition-all focus:outline-none focus:ring-2 focus:ring-[#00c2a8]"
      >
        <span className="font-semibold">{displayLabel}</span>
        <Calendar size={15} className="text-[#5a6a7e] shrink-0" />
      </button>

      {/* Popup */}
      {open && (
        <div
          className="absolute top-full left-0 mt-2 z-50 bg-white rounded-2xl shadow-2xl border border-[#e8edf4] w-72 overflow-hidden"
          onMouseDown={(e) => e.preventDefault()}
        >

          {/* ── Day view ── */}
          {view === "day" && (
            <>
              {/* Month/year header */}
              <div className="bg-[#0f2d52] px-4 py-3 flex items-center justify-between">
                <button onClick={() => shiftMonth(-1)} className="text-white/70 hover:text-white p-1 rounded transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setView("month")}
                  className="text-white font-['Rajdhani'] font-bold text-base hover:text-[#00c2a8] transition-colors"
                >
                  {MONTH_NAMES[calMonth]} {calYear}
                </button>
                <button onClick={() => shiftMonth(1)} className="text-white/70 hover:text-white p-1 rounded transition-colors">
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Day names */}
              <div className="grid grid-cols-7 px-3 pt-3 pb-1">
                {DAY_NAMES.map((d) => (
                  <div key={d} className="text-center text-[10px] font-bold text-[#5a6a7e] uppercase tracking-wide py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Date cells */}
              <div className="grid grid-cols-7 px-3 pb-3 gap-y-0.5">
                {cells.map((day, i) => {
                  if (!day) return <div key={`e-${i}`} />;
                  const dateStr = fmt(calYear, calMonth, day);
                  const isSelected = dateStr === value;
                  const isToday = dateStr === todayStr;
                  return (
                    <button
                      key={dateStr}
                      onClick={() => { onChange(dateStr); setOpen(false); }}
                      className={`w-full aspect-square rounded-lg text-xs font-semibold transition-all flex items-center justify-center
                        ${isSelected
                          ? "bg-[#00c2a8] text-white shadow-sm"
                          : isToday
                          ? "border-2 border-[#00c2a8] text-[#00c2a8]"
                          : "text-[#0d1b2a] hover:bg-[#f4f6f9]"
                        }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              {/* Today shortcut */}
              <div className="border-t border-[#e8edf4] px-3 py-2">
                <button
                  onClick={() => { onChange(todayStr); setCalYear(today.getFullYear()); setCalMonth(today.getMonth()); setOpen(false); }}
                  className="w-full text-xs font-semibold text-[#00c2a8] hover:underline"
                >
                  Today
                </button>
              </div>
            </>
          )}

          {/* ── Month view ── */}
          {view === "month" && (
            <>
              <div className="bg-[#0f2d52] px-4 py-3 flex items-center justify-between">
                <button onClick={() => setCalYear((y) => y - 1)} className="text-white/70 hover:text-white p-1 rounded transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setView("year")}
                  className="text-white font-['Rajdhani'] font-bold text-base hover:text-[#00c2a8] transition-colors"
                >
                  {calYear}
                </button>
                <button onClick={() => setCalYear((y) => y + 1)} className="text-white/70 hover:text-white p-1 rounded transition-colors">
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 p-4">
                {MONTH_NAMES.map((name, mi) => {
                  const isActive = mi === calMonth && calYear === sel.getFullYear();
                  return (
                    <button
                      key={name}
                      onClick={() => { setCalMonth(mi); setView("day"); }}
                      className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
                        isActive
                          ? "bg-[#00c2a8] text-white"
                          : "text-[#0d1b2a] hover:bg-[#f4f6f9]"
                      }`}
                    >
                      {name.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ── Year view ── */}
          {view === "year" && (
            <>
              <div className="bg-[#0f2d52] px-4 py-3 flex items-center justify-between">
                <button onClick={() => setCalYear((y) => y - 12)} className="text-white/70 hover:text-white p-1 rounded transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <span className="text-white font-['Rajdhani'] font-bold text-base">
                  {yearRange[0]} – {yearRange[yearRange.length - 1]}
                </span>
                <button onClick={() => setCalYear((y) => y + 12)} className="text-white/70 hover:text-white p-1 rounded transition-colors">
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 p-4">
                {yearRange.map((yr) => (
                  <button
                    key={yr}
                    onClick={() => { setCalYear(yr); setView("month"); }}
                    className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      yr === calYear
                        ? "bg-[#0f2d52] text-white"
                        : "text-[#0d1b2a] hover:bg-[#f4f6f9]"
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
