"use client";

import { useState } from "react";
import {
  AlertCircle,
  LayoutDashboard,
  Calendar,
  ScanLine,
  Menu,
  QrCode,
  Eye,
  ListChecks,
  X,
  CheckCircle,
  FileText,
} from "lucide-react";
import type { PendingBooking } from "@/types/booking";

// ─── PAGE: Admin ───────────────────────────────────────────────────────────────
export function AdminPage({
  pendingBookings,
  onVerify,
}: {
  pendingBookings: PendingBooking[];
  onVerify: (id: string) => void;
}) {
  const [activeMenu, setActiveMenu] = useState<"pending" | "fields" | "schedule" | "scan">("pending");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewReceiptId, setViewReceiptId] = useState<string | null>(null);
  const [scanOpen, setScanOpen] = useState(false);

  const pending = pendingBookings.filter((b) => b.status === "pending");
  const verified = pendingBookings.filter((b) => b.status === "verified");
  const receiptBooking = pendingBookings.find((b) => b.id === viewReceiptId) ?? null;
  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  const navItems = [
    { key: "pending" as const, icon: <AlertCircle size={16} />, label: "Pending Verifications", badge: pending.length },
    { key: "fields" as const, icon: <LayoutDashboard size={16} />, label: "Manage Fields" },
    { key: "schedule" as const, icon: <Calendar size={16} />, label: "Booking Schedule" },
    { key: "scan" as const, icon: <ScanLine size={16} />, label: "Scan QR Check-in" },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 bg-[#0f2d52] flex flex-col transition-transform duration-300 md:translate-x-0 md:static ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`} style={{ top: "56px" }}>
        <div className="px-5 py-5 border-b border-white/10">
          <p className="text-white/40 text-[10px] font-bold tracking-widest uppercase">Control Panel</p>
          <p className="text-white font-['Rajdhani'] font-bold text-lg mt-0.5">Admin Portal</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button key={item.key} onClick={() => { setActiveMenu(item.key); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left ${activeMenu === item.key ? "bg-[#00c2a8] text-white" : "text-white/60 hover:text-white hover:bg-white/10"}`}>
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {"badge" in item && (item.badge as number) > 0 && (
                <span className="bg-amber-400 text-[#0f2d52] text-[10px] font-black px-1.5 py-0.5 rounded-full leading-none">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={() => setScanOpen(true)}
            className="w-full flex items-center justify-center gap-2 bg-[#00c2a8] hover:bg-[#00a893] text-white py-2.5 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide transition-colors">
            <QrCode size={15} />
            Scan QR Check-in
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <div className="bg-white border-b border-[#e8edf4] px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
          <button className="md:hidden text-[#0f2d52]" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <div className="flex-1">
            <h1 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52]">
              {navItems.find(n => n.key === activeMenu)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#5a6a7e]">
            <span className="hidden sm:block font-['JetBrains_Mono']">{new Date().toLocaleDateString("en-ID", { weekday:"short", day:"numeric", month:"short", year:"numeric" })}</span>
          </div>
        </div>

        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: "Pending", count: pending.length, color: "text-amber-500", bg: "bg-amber-50 border-amber-100" },
              { label: "Verified Today", count: verified.length, color: "text-[#00c2a8]", bg: "bg-[#00c2a8]/10 border-[#00c2a8]/20" },
              { label: "Total Bookings", count: pendingBookings.length, color: "text-[#0f2d52]", bg: "bg-[#e8f0fb] border-[#c8d3e0]" },
            ].map((s) => (
              <div key={s.label} className={`${s.bg} border rounded-xl px-4 py-3`}>
                <p className={`font-['Rajdhani'] font-bold text-2xl ${s.color}`}>{s.count}</p>
                <p className="text-xs text-[#5a6a7e] font-semibold mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Pending Verifications */}
          {activeMenu === "pending" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#e8edf4] flex items-center gap-2">
                  <AlertCircle size={15} className="text-amber-500" />
                  <h2 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a]">Pending Verifications</h2>
                  <span className="ml-auto text-[10px] bg-amber-100 text-amber-700 font-black px-2 py-0.5 rounded-full">{pending.length} ITEMS</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#f8f9fb] text-[#5a6a7e] text-[11px] font-bold uppercase tracking-widest">
                        <th className="px-5 py-3 text-left">Booking ID</th>
                        <th className="px-5 py-3 text-left hidden sm:table-cell">Field</th>
                        <th className="px-5 py-3 text-left hidden md:table-cell">Time Slot</th>
                        <th className="px-5 py-3 text-left">Total</th>
                        <th className="px-5 py-3 text-left">Status</th>
                        <th className="px-5 py-3 text-left">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pending.map((b, i) => (
                        <tr key={b.id} className={`border-t border-[#f0f3f7] ${i % 2 === 0 ? "bg-white" : "bg-[#fafbfc]"} hover:bg-[#f4f6f9] transition-colors`}>
                          <td className="px-5 py-3.5">
                            <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#0f2d52] bg-[#e8f0fb] px-2 py-0.5 rounded">{b.id}</span>
                          </td>
                          <td className="px-5 py-3.5 text-[#5a6a7e] text-xs hidden sm:table-cell">{b.fieldName}</td>
                          <td className="px-5 py-3.5 text-[#5a6a7e] text-xs hidden md:table-cell font-['JetBrains_Mono']">{b.startTime}–{b.endTime}</td>
                          <td className="px-5 py-3.5 font-bold text-[#0f2d52] text-sm">{fmt(b.total)}</td>
                          <td className="px-5 py-3.5">
                            <span className="inline-flex items-center gap-1 text-[10px] font-black bg-amber-100 text-amber-700 px-2 py-1 rounded-full uppercase tracking-wide">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              Pending
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <button onClick={() => setViewReceiptId(b.id)}
                              className="flex items-center gap-1.5 text-xs bg-[#0f2d52] hover:bg-[#1a3f6f] text-white px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap">
                              <Eye size={12} />
                              Check Receipt
                            </button>
                          </td>
                        </tr>
                      ))}
                      {pending.length === 0 && (
                        <tr><td colSpan={6} className="px-5 py-12 text-center">
                          <CheckCircle size={32} className="text-[#00c2a8] mx-auto mb-2" />
                          <p className="text-[#5a6a7e] text-sm font-semibold">All verifications complete!</p>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* All bookings */}
              <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#e8edf4] flex items-center gap-2">
                  <ListChecks size={15} className="text-[#5a6a7e]" />
                  <h2 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a]">All Bookings</h2>
                  <span className="ml-auto text-[10px] text-[#5a6a7e] font-bold">{pendingBookings.length} records</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#f8f9fb] text-[#5a6a7e] text-[11px] font-bold uppercase tracking-widest">
                        <th className="px-5 py-3 text-left">Customer</th>
                        <th className="px-5 py-3 text-left hidden md:table-cell">Field</th>
                        <th className="px-5 py-3 text-left hidden sm:table-cell">Time</th>
                        <th className="px-5 py-3 text-left">Total</th>
                        <th className="px-5 py-3 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingBookings.length === 0 && (
                        <tr><td colSpan={5} className="px-5 py-10 text-center text-[#5a6a7e] text-sm">No bookings yet.</td></tr>
                      )}
                      {pendingBookings.map((b, i) => (
                        <tr key={b.id} className={`border-t border-[#f0f3f7] ${i % 2 === 0 ? "bg-white" : "bg-[#fafbfc]"} hover:bg-[#f4f6f9] transition-colors`}>
                          <td className="px-5 py-3.5 font-semibold text-[#0d1b2a]">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-[#e8f0fb] flex items-center justify-center text-[#0f2d52] text-xs font-bold shrink-0">
                                {b.id.slice(-2)}
                              </div>
                              <span className="font-['JetBrains_Mono'] text-xs text-[#0f2d52]">{b.id}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-[#5a6a7e] text-xs hidden md:table-cell">{b.fieldName}</td>
                          <td className="px-5 py-3.5 text-[#5a6a7e] text-xs hidden sm:table-cell font-['JetBrains_Mono']">{b.startTime}–{b.endTime}</td>
                          <td className="px-5 py-3.5 font-bold text-[#0f2d52]">{fmt(b.total)}</td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wide ${b.status === "pending" ? "bg-amber-100 text-amber-700" : b.status === "verified" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${b.status === "pending" ? "bg-amber-500 animate-pulse" : b.status === "verified" ? "bg-emerald-500" : "bg-red-500"}`} />
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeMenu === "fields" && (
            <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-8 text-center">
              <LayoutDashboard size={40} className="text-[#c8d3e0] mx-auto mb-3" />
              <h3 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52] mb-1">Manage Fields</h3>
              <p className="text-[#5a6a7e] text-sm">Field configuration panel — coming soon.</p>
            </div>
          )}
          {activeMenu === "schedule" && (
            <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-8 text-center">
              <Calendar size={40} className="text-[#c8d3e0] mx-auto mb-3" />
              <h3 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52] mb-1">Booking Schedule</h3>
              <p className="text-[#5a6a7e] text-sm">Full schedule calendar — coming soon.</p>
            </div>
          )}
          {activeMenu === "scan" && (
            <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-10 text-center max-w-sm mx-auto">
              <div className="w-20 h-20 rounded-2xl bg-[#e8f0fb] flex items-center justify-center mx-auto mb-4">
                <ScanLine size={40} className="text-[#0f2d52]" />
              </div>
              <h3 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52] mb-2">Scan QR Check-in</h3>
              <p className="text-[#5a6a7e] text-sm mb-5">Point the camera at the customer's e-invoice QR code to verify their check-in.</p>
              <button className="w-full bg-[#00c2a8] hover:bg-[#00a893] text-white py-3 rounded-xl font-['Rajdhani'] font-bold tracking-wide transition-colors flex items-center justify-center gap-2">
                <QrCode size={18} />
                OPEN CAMERA
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      {viewReceiptId && receiptBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="bg-[#0f2d52] px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-white font-['Rajdhani'] font-bold text-base">Payment Receipt</h3>
                <p className="text-white/50 text-xs font-['JetBrains_Mono']">{receiptBooking.id}</p>
              </div>
              <button onClick={() => setViewReceiptId(null)} className="text-white/60 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-[#f4f6f9] rounded-lg p-3 space-y-1.5 text-xs">
                {[["Field", receiptBooking.fieldName], ["Date", receiptBooking.date], ["Slot", `${receiptBooking.startTime} – ${receiptBooking.endTime}`]].map(([l, v]) => (
                  <div key={l} className="flex justify-between">
                    <span className="text-[#5a6a7e]">{l}</span>
                    <span className="font-semibold text-[#0d1b2a]">{v}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-1 border-t border-[#e8edf4]">
                  <span className="font-bold text-[#0d1b2a]">Total</span>
                  <span className="font-bold text-[#0f2d52]">{fmt(receiptBooking.total)}</span>
                </div>
              </div>
              <div className="rounded-xl overflow-hidden border border-[#e8edf4] bg-[#f4f6f9]">
                {receiptBooking.receiptFile.type.startsWith("image/") ? (
                  <img src={receiptBooking.receiptURL} alt="Payment receipt" className="w-full max-h-56 object-contain" />
                ) : (
                  <div className="h-36 flex flex-col items-center justify-center gap-2">
                    <FileText size={36} className="text-[#aab4c2]" />
                    <p className="text-xs text-[#5a6a7e]">{receiptBooking.receiptFile.name}</p>
                  </div>
                )}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setViewReceiptId(null)} className="flex-1 border border-[#e8edf4] py-2.5 rounded-lg text-sm font-semibold text-[#5a6a7e] hover:bg-[#f4f6f9] transition-colors">Close</button>
                {receiptBooking.status === "pending" && (
                  <button onClick={() => { onVerify(receiptBooking.id); setViewReceiptId(null); }}
                    className="flex-1 bg-[#00c2a8] text-white py-2.5 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide hover:bg-[#00a893] transition-colors flex items-center justify-center gap-1">
                    <CheckCircle size={14} />VERIFY
                  </button>
                )}
                {receiptBooking.status === "verified" && (
                  <div className="flex-1 bg-emerald-50 text-emerald-700 py-2.5 rounded-lg text-sm font-bold text-center flex items-center justify-center gap-1">
                    <CheckCircle size={14} />Verified
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Scan Modal */}
      {scanOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="bg-[#0f2d52] px-6 py-4 flex items-center justify-between">
              <h3 className="text-white font-['Rajdhani'] font-bold text-lg flex items-center gap-2"><QrCode size={18} />Scan QR Check-in</h3>
              <button onClick={() => setScanOpen(false)} className="text-white/60 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-6 text-center space-y-4">
              <div className="w-48 h-48 mx-auto bg-[#f4f6f9] rounded-xl border-2 border-dashed border-[#c8d3e0] flex items-center justify-center">
                <div className="text-center space-y-2">
                  <ScanLine size={48} className="text-[#c8d3e0] mx-auto" />
                  <p className="text-xs text-[#5a6a7e]">Point camera at QR</p>
                </div>
              </div>
              <button onClick={() => setScanOpen(false)} className="w-full bg-[#00c2a8] hover:bg-[#00a893] text-white py-3 rounded-lg font-['Rajdhani'] font-bold tracking-wide transition-colors">OPEN CAMERA</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
