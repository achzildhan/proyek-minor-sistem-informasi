"use client";

import { useMemo, useState } from "react";
import { Calendar, Download, DollarSign, BookOpen, TrendingUp } from "lucide-react";
import { DashboardTopBar } from "@/components/shared/DashboardTopBar";
import { MiniBarChart } from "@/components/shared/MiniBarChart";
import { MiniLineChart } from "@/components/shared/MiniLineChart";
import type { Booking, Court, StatusPesanan } from "@/lib/types";

const fmtRupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const REVENUE_STATUSES: StatusPesanan[] = ["LUNAS", "SELESAI"];

function formatDay(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Wraps a CSV field in quotes and escapes any embedded quotes, per RFC 4180.
function csvField(value: string | number): string {
  const str = String(value);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function OwnerDashboard({
  allBookings,
  courts,
}: {
  allBookings: Booking[];
  courts: Court[];
}) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const courtsById = useMemo(() => new Map(courts.map((c) => [c.id, c])), [courts]);

  // Every booking with a "paid" status, regardless of the date filter —
  // used for the read-only "total booking tercatat" footer.
  const revenueBookingsAll = useMemo(
    () => allBookings.filter((b) => REVENUE_STATUSES.includes(b.status_pesanan)),
    [allBookings]
  );

  // The date-range-filtered set that drives every KPI, chart, and the CSV export.
  const revenueBookings = useMemo(() => {
    return revenueBookingsAll.filter((b) => {
      if (dateFrom && b.tanggal_main < dateFrom) return false;
      if (dateTo && b.tanggal_main > dateTo) return false;
      return true;
    });
  }, [revenueBookingsAll, dateFrom, dateTo]);

  const totalRevenue = revenueBookings.reduce((sum, b) => sum + b.total_harga, 0);
  const totalTransactions = revenueBookings.length;
  const avgTicket = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

  const { chartData, revenueData, hasEnoughDataForCharts } = useMemo(() => {
    const byDate = new Map<string, { count: number; rev: number }>();
    for (const b of revenueBookings) {
      const entry = byDate.get(b.tanggal_main) ?? { count: 0, rev: 0 };
      entry.count += 1;
      entry.rev += b.total_harga;
      byDate.set(b.tanggal_main, entry);
    }
    const sortedDates = Array.from(byDate.keys()).sort();
    return {
      chartData: sortedDates.map((date, i) => ({ id: `d-${i}`, day: formatDay(date), bookings: byDate.get(date)!.count })),
      revenueData: sortedDates.map((date, i) => ({ id: `r-${i}`, day: formatDay(date), rev: byDate.get(date)!.rev })),
      hasEnoughDataForCharts: sortedDates.length >= 2,
    };
  }, [revenueBookings]);

  const revenueByCourt = useMemo(() => {
    return courts
      .map((court) => ({
        court,
        rev: revenueBookings.filter((b) => b.court_id === court.id).reduce((s, b) => s + b.total_harga, 0),
      }))
      .sort((a, b) => b.rev - a.rev);
  }, [courts, revenueBookings]);
  const topRev = revenueByCourt[0]?.rev || 1;

  const exportCsv = () => {
    const header = ["Booking ID", "Lapangan", "Tanggal Main", "Jam Mulai", "Durasi (jam)", "Total Harga", "Status"];
    const rows = revenueBookings.map((b) => [
      b.id,
      courtsById.get(b.court_id)?.nama_lapangan ?? b.court_id,
      b.tanggal_main,
      b.jam_mulai,
      b.durasi,
      b.total_harga,
      b.status_pesanan,
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvField).join(",")).join("\r\n");

    // Blob + object URL + hidden <a download> — the fastest way to trigger a
    // real file download client-side, no PDF library or server round-trip needed.
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const rangeLabel = dateFrom || dateTo ? `${dateFrom || "awal"}_sd_${dateTo || "akhir"}` : "semua-tanggal";
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-pendapatan-gatsu-${rangeLabel}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <DashboardTopBar title="Owner Dashboard" />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-[#00c2a8] font-['Rajdhani'] font-semibold tracking-widest text-xs uppercase mb-1">
              Business Intelligence
            </p>
            <h1 className="font-['Rajdhani'] font-bold text-3xl text-[#0f2d52]">Executive Analytics</h1>
            <p className="text-[#5a6a7e] text-sm mt-0.5">
              Berdasarkan booking berstatus LUNAS &amp; SELESAI &middot; Gatsu Sport Center
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-white border border-[#e8edf4] rounded-lg px-3 py-1.5 text-sm text-[#0d1b2a] shadow-sm">
              <Calendar size={14} className="text-[#5a6a7e]" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                max={dateTo || undefined}
                className="border-none outline-none text-sm bg-transparent w-32"
              />
              <span className="text-[#c8d3e0]">&rarr;</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                min={dateFrom || undefined}
                className="border-none outline-none text-sm bg-transparent w-32"
              />
              {(dateFrom || dateTo) && (
                <button
                  onClick={() => { setDateFrom(""); setDateTo(""); }}
                  className="text-xs text-[#5a6a7e] hover:text-[#0f2d52] underline shrink-0"
                >
                  Reset
                </button>
              )}
            </div>
            <button
              onClick={exportCsv}
              disabled={revenueBookings.length === 0}
              className="flex items-center gap-2 bg-[#0f2d52] hover:bg-[#1a3f6f] disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide transition-colors shadow-sm"
            >
              <Download size={14} />
              Export CSV ({revenueBookings.length})
            </button>
          </div>
        </div>

        {/* KPI Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {[
            {
              label: "Total Pendapatan",
              value: fmtRupiah(totalRevenue),
              icon: <DollarSign size={22} className="text-[#00c2a8]" />,
              accent: "border-t-4 border-t-[#00c2a8]",
            },
            {
              label: "Total Transaksi Lunas/Selesai",
              value: String(totalTransactions),
              icon: <BookOpen size={22} className="text-[#3b82f6]" />,
              accent: "border-t-4 border-t-[#3b82f6]",
            },
            {
              label: "Rata-rata per Transaksi",
              value: fmtRupiah(avgTicket),
              icon: <TrendingUp size={22} className="text-[#f59e0b]" />,
              accent: "border-t-4 border-t-[#f59e0b]",
            },
          ].map((card) => (
            <div key={card.label} className={`bg-white rounded-xl shadow-sm ${card.accent} p-6`}>
              <div className="w-11 h-11 rounded-xl bg-[#f4f6f9] flex items-center justify-center mb-4">
                {card.icon}
              </div>
              <p className="font-['Rajdhani'] font-bold text-2xl text-[#0f2d52] leading-tight mb-1">
                {card.value}
              </p>
              <p className="text-xs text-[#5a6a7e] font-semibold">{card.label}</p>
            </div>
          ))}
        </div>

        {!hasEnoughDataForCharts ? (
          <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-10 text-center mb-6">
            <TrendingUp size={32} className="text-[#c8d3e0] mx-auto mb-3" />
            <h3 className="font-['Rajdhani'] font-bold text-lg text-[#0f2d52] mb-1">Belum cukup data untuk grafik</h3>
            <p className="text-[#5a6a7e] text-sm">
              Grafik tren akan muncul setelah ada booking LUNAS/SELESAI di minimal 2 tanggal berbeda
              {(dateFrom || dateTo) && " dalam rentang yang dipilih"}.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-6 mb-6">
            <div className="mb-6">
              <h2 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52]">Revenue Trend</h2>
              <p className="text-xs text-[#5a6a7e] mt-0.5">Pendapatan per tanggal (booking LUNAS/SELESAI)</p>
            </div>
            <MiniLineChart data={revenueData} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Revenue by court */}
          <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5">
            <h3 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a] mb-4">Revenue by Court</h3>
            {revenueByCourt.length === 0 ? (
              <p className="text-sm text-[#5a6a7e]">Belum ada data.</p>
            ) : (
              <div className="space-y-4">
                {revenueByCourt.map(({ court, rev }) => (
                  <div key={court.id}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-semibold text-[#0d1b2a]">{court.nama_lapangan}</span>
                      <span className="font-bold text-[#0f2d52]">{fmtRupiah(rev)}</span>
                    </div>
                    <div className="h-2 bg-[#e8edf4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#00c2a8] rounded-full transition-all"
                        style={{ width: `${topRev > 0 ? Math.round((rev / topRev) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Booking volume bar chart */}
          <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5">
            <h3 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a] mb-4">Booking Volume</h3>
            {hasEnoughDataForCharts ? (
              <MiniBarChart data={chartData} />
            ) : (
              <p className="text-sm text-[#5a6a7e]">
                {totalTransactions === 0
                  ? "Belum ada booking LUNAS/SELESAI pada rentang ini."
                  : "Butuh booking di minimal 2 tanggal berbeda untuk grafik."}
              </p>
            )}
          </div>
        </div>

        <p className="text-xs text-[#aab4c2] mt-6">
          {courtsById.size} lapangan terdaftar &middot; {revenueBookingsAll.length} total booking LUNAS/SELESAI tercatat
          {(dateFrom || dateTo) && ` (${revenueBookings.length} pada rentang yang dipilih)`}.
        </p>
      </div>
    </div>
  );
}
