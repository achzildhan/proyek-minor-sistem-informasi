"use client";

import { useState, useRef } from "react";

// ─── Mini Line Chart ──────────────────────────────────────────────────────────
export function MiniLineChart({ data }: { data: { id: string; day: string; rev: number }[] }) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; item: typeof data[0] } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const W = 100, H = 100;
  const max = Math.max(...data.map((d) => d.rev));
  const min = Math.min(...data.map((d) => d.rev));
  const range = max - min || 1;
  const pad = { top: 12, right: 8, bottom: 32, left: 52 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;
  const n = data.length;
  const px = (i: number) => pad.left + (i / (n - 1)) * chartW;
  const py = (v: number) => pad.top + (1 - (v - min) / range) * chartH;
  const points = data.map((d, i) => `${px(i)},${py(d.rev)}`).join(" ");
  const areaPoints = `${px(0)},${pad.top + chartH} ${points} ${px(n - 1)},${pad.top + chartH}`;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => min + t * range);
  const fmtRev = (v: number) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${(v / 1000).toFixed(0)}K`;
  const labelInterval = Math.ceil(n / 6);

  return (
    <div className="relative w-full" ref={containerRef} style={{ height: "260px" }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00c2a8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#00c2a8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {yTicks.map((t, i) => (
          <line key={i} x1={pad.left} y1={py(t)} x2={pad.left + chartW} y2={py(t)} stroke="#e8edf4" strokeWidth="0.4" strokeDasharray="2 2" />
        ))}
        {/* Y labels */}
        {yTicks.map((t, i) => (
          <text key={`yl-${i}`} x={pad.left - 2} y={py(t) + 1} textAnchor="end" fontSize="3.2" fill="#5a6a7e" fontFamily="JetBrains Mono">{fmtRev(t)}</text>
        ))}
        {/* X labels */}
        {data.map((d, i) => i % labelInterval === 0 && (
          <text key={`xl-${d.id}`} x={px(i)} y={H - 2} textAnchor="middle" fontSize="3" fill="#5a6a7e" fontFamily="JetBrains Mono">{d.day}</text>
        ))}
        {/* Area fill */}
        <polygon points={areaPoints} fill="url(#lineGrad)" />
        {/* Line */}
        <polyline points={points} fill="none" stroke="#00c2a8" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
        {/* Hover dots */}
        {data.map((d, i) => (
          <circle key={d.id} cx={px(i)} cy={py(d.rev)} r="1.5" fill="white" stroke="#00c2a8" strokeWidth="0.8"
            className="cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
            onMouseEnter={(e) => {
              const rect = containerRef.current?.getBoundingClientRect();
              const svgRect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
              const scaleX = svgRect.width / W;
              const scaleY = svgRect.height / H;
              setTooltip({ x: px(i) * scaleX, y: py(d.rev) * scaleY, item: d });
            }}
            onMouseLeave={() => setTooltip(null)}
          />
        ))}
      </svg>
      {tooltip && (
        <div className="absolute z-10 pointer-events-none bg-[#0f2d52] text-white rounded-lg px-3 py-2 shadow-xl text-xs -translate-x-1/2 -translate-y-full"
          style={{ left: tooltip.x, top: tooltip.y - 8 }}>
          <p className="font-['JetBrains_Mono'] font-bold">{tooltip.item.day}</p>
          <p className="text-[#00c2a8] font-bold">Rp {tooltip.item.rev.toLocaleString("id-ID")}</p>
        </div>
      )}
    </div>
  );
}
