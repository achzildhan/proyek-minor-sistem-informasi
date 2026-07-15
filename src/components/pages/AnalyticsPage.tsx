"use client";

import { useState } from "react";
import { Calendar, Download, ChevronDown, DollarSign, BookOpen, Percent, TrendingUp } from "lucide-react";
import { CHART_DATA, REVENUE_DATA } from "@/lib/mock-data";
import { MiniBarChart } from "@/components/shared/MiniBarChart";
import { MiniLineChart } from "@/components/shared/MiniLineChart";

// ─── PAGE: Analytics ──────────────────────────────────────────────────────────
export function AnalyticsPage() {
  const [dateFrom, setDateFrom] = useState("2025-06-11");
  const [dateTo, setDateTo] = useState("2025-07-11");

  const totalRev = REVENUE_DATA.reduce((s, d) => s + d.rev, 0);
  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-[#00c2a8] font-['Rajdhani'] font-semibold tracking-widest text-xs uppercase mb-1">Business Intelligence</p>
            <h1 className="font-['Rajdhani'] font-bold text-3xl text-[#0f2d52]">Executive Analytics</h1>
            <p className="text-[#5a6a7e] text-sm mt-0.5">Financial overview · Gatsu Sport Center</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-white border border-[#e8edf4] rounded-lg px-3 py-1.5 text-sm text-[#0d1b2a] shadow-sm">
              <Calendar size={14} className="text-[#5a6a7e]" />
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                className="border-none outline-none text-sm bg-transparent w-28" />
              <span className="text-[#c8d3e0]">→</span>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                className="border-none outline-none text-sm bg-transparent w-28" />
            </div>
            <button className="flex items-center gap-2 bg-[#0f2d52] hover:bg-[#1a3f6f] text-white px-4 py-2 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide transition-colors shadow-sm">
              <Download size={14} />
              Export Financial Report
              <ChevronDown size={13} className="opacity-60" />
            </button>
          </div>
        </div>

        {/* KPI Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {[
            {
              label: "Total Monthly Revenue",
              value: fmt(totalRev),
              sub: "+12.4% vs last month",
              trend: true,
              icon: <DollarSign size={22} className="text-[#00c2a8]" />,
              accent: "border-t-4 border-t-[#00c2a8]",
            },
            {
              label: "Total Active Bookings",
              value: "589",
              sub: "+8.1% vs last month",
              trend: true,
              icon: <BookOpen size={22} className="text-[#3b82f6]" />,
              accent: "border-t-4 border-t-[#3b82f6]",
            },
            {
              label: "Occupancy Rate",
              value: "73.2%",
              sub: "+4.5% vs last month",
              trend: true,
              icon: <Percent size={22} className="text-[#f59e0b]" />,
              accent: "border-t-4 border-t-[#f59e0b]",
            },
          ].map((card) => (
            <div key={card.label} className={`bg-white rounded-xl shadow-sm ${card.accent} p-6`}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#f4f6f9] flex items-center justify-center">
                  {card.icon}
                </div>
                {card.trend && (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                    <TrendingUp size={11} />
                    {card.sub.split(" ")[0]}
                  </span>
                )}
              </div>
              <p className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52] leading-tight mb-1">
                {card.value}
              </p>
              <p className="text-xs text-[#5a6a7e] font-semibold">{card.label}</p>
              <p className="text-xs text-[#aab4c2] mt-1">{card.sub}</p>
            </div>
          ))}
        </div>

        {/* Revenue Line Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52]">Revenue Trend</h2>
              <p className="text-xs text-[#5a6a7e] mt-0.5">Daily revenue over the last 30 days</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#5a6a7e]">
              <span className="flex items-center gap-1.5">
                <span className="w-6 h-0.5 bg-[#00c2a8] rounded inline-block" />
                Revenue
              </span>
            </div>
          </div>
          <MiniLineChart data={REVENUE_DATA} />
        </div>

        {/* Field breakdown + bookings bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Field performance */}
          <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5">
            <h3 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a] mb-4">Revenue by Field</h3>
            <div className="space-y-4">
              {[
                { name: "Field A – Premium", rev: 9630000, pct: 74 },
                { name: "Field B – Standard", rev: 7920000, pct: 61 },
                { name: "Field C – Indoor", rev: 7200000, pct: 55 },
              ].map((f) => (
                <div key={f.name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold text-[#0d1b2a]">{f.name}</span>
                    <span className="font-bold text-[#0f2d52]">{fmt(f.rev)}</span>
                  </div>
                  <div className="h-2 bg-[#e8edf4] rounded-full overflow-hidden">
                    <div className="h-full bg-[#00c2a8] rounded-full transition-all" style={{ width: `${f.pct}%` }} />
                  </div>
                  <p className="text-[10px] text-[#5a6a7e] mt-0.5">{f.pct}% utilization</p>
                </div>
              ))}
            </div>
          </div>

          {/* Booking trend bar */}
          <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5">
            <h3 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a] mb-4">Booking Volume</h3>
            <MiniBarChart data={CHART_DATA} />
          </div>
        </div>
      </div>
    </div>
  );
}
