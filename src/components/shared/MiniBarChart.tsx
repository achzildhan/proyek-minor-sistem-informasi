"use client";

import { useState, useRef } from "react";

// ─── Custom Bar Chart (no recharts — avoids duplicate-key warnings) ──────────
export function MiniBarChart({ data }: { data: { id: string; day: string; bookings: number }[] }) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; item: typeof data[0] } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const max = Math.max(...data.map((d) => d.bookings));
  const yTicks = [0, 10, 20, 30, 40].filter((t) => t <= Math.ceil(max / 10) * 10);
  const chartH = 200;
  const labelInterval = 4;

  return (
    <div className="relative select-none" ref={containerRef}>
      <div className="flex gap-0 items-end h-[200px] pl-8 pr-2">
        {/* Y-axis grid lines (absolute) */}
        <div className="absolute inset-0 pl-8 pr-2 pointer-events-none">
          {yTicks.map((t) => {
            const pct = t / (Math.ceil(max / 10) * 10);
            return (
              <div
                key={t}
                className="absolute left-0 right-0 flex items-center"
                style={{ bottom: `${pct * chartH}px` }}
              >
                <span className="text-[10px] text-[#5a6a7e] w-7 text-right pr-1.5 font-['JetBrains_Mono'] shrink-0">
                  {t}
                </span>
                <div className="flex-1 border-t border-dashed border-[#e8edf4]" />
              </div>
            );
          })}
        </div>

        {/* Bars */}
        {data.map((d, i) => {
          const heightPct = d.bookings / (Math.ceil(max / 10) * 10);
          return (
            <div
              key={d.id}
              className="flex-1 flex flex-col items-center justify-end group"
              style={{ height: `${chartH}px` }}
              onMouseEnter={(e) => {
                const rect = containerRef.current?.getBoundingClientRect();
                const elRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                setTooltip({
                  x: elRect.left - (rect?.left ?? 0) + elRect.width / 2,
                  y: elRect.top - (rect?.top ?? 0) - 8,
                  item: d,
                });
              }}
              onMouseLeave={() => setTooltip(null)}
            >
              <div
                className="w-full max-w-[18px] rounded-t-[3px] bg-[#0f2d52] group-hover:bg-[#00c2a8] transition-colors cursor-pointer"
                style={{ height: `${Math.max(heightPct * chartH, 2)}px` }}
              />
            </div>
          );
        })}
      </div>

      {/* X-axis labels */}
      <div className="flex gap-0 pl-8 pr-2 mt-1">
        {data.map((d, i) => (
          <div key={d.id} className="flex-1 flex justify-center">
            {i % labelInterval === 0 && (
              <span className="text-[9px] text-[#5a6a7e] font-['JetBrains_Mono'] whitespace-nowrap">
                {d.day}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute z-10 pointer-events-none bg-white border border-[#e8edf4] rounded-lg px-3 py-2 shadow-lg text-xs -translate-x-1/2 -translate-y-full"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <p className="font-['JetBrains_Mono'] font-semibold text-[#0f2d52]">{tooltip.item.day}</p>
          <p className="text-[#5a6a7e]">{tooltip.item.bookings} bookings</p>
        </div>
      )}
    </div>
  );
}
