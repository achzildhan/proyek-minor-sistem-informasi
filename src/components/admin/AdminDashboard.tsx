"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  LayoutDashboard,
  ListChecks,
  Menu,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { DashboardTopBar } from "@/components/shared/DashboardTopBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Booking, Court, StatusPesanan } from "@/lib/types";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const fmtRupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const STATUS_STYLE: Record<StatusPesanan, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  MENUNGGU_VERIFIKASI: "bg-blue-100 text-blue-700",
  LUNAS: "bg-emerald-100 text-emerald-700",
  SELESAI: "bg-[#e8f0fb] text-[#0f2d52]",
};

type CourtFormState = { nama_lapangan: string; harga_per_jam: string; foto_url: string };

const EMPTY_FORM: CourtFormState = { nama_lapangan: "", harga_per_jam: "", foto_url: "" };

export function AdminDashboard({
  initialCourts,
  initialBookings,
}: {
  initialCourts: Court[];
  initialBookings: Booking[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [activeMenu, setActiveMenu] = useState<"courts" | "bookings">("courts");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CourtFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);

  const courtsById = useMemo(() => {
    const map = new Map<string, Court>();
    initialCourts.forEach((c) => map.set(c.id, c));
    return map;
  }, [initialCourts]);

  const refresh = () => startTransition(() => router.refresh());

  const startEdit = (court: Court) => {
    setEditingId(court.id);
    setForm({
      nama_lapangan: court.nama_lapangan,
      harga_per_jam: String(court.harga_per_jam),
      foto_url: court.foto_url,
    });
    setFormError(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  const submitCourt = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const harga = Number(form.harga_per_jam);
    if (!form.nama_lapangan.trim()) return setFormError("Nama lapangan wajib diisi.");
    if (!Number.isFinite(harga) || harga <= 0) return setFormError("Harga per jam harus angka positif.");
    if (!form.foto_url.trim()) return setFormError("Foto URL wajib diisi.");

    setSubmitting(true);
    try {
      const url = editingId ? `/api/courts/${editingId}` : "/api/courts";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_lapangan: form.nama_lapangan,
          harga_per_jam: harga,
          foto_url: form.foto_url,
        }),
      });
      const json = (await res.json()) as ApiResponse<Court>;
      if (!res.ok || !json.success) {
        setFormError(json.error ?? "Gagal menyimpan lapangan.");
        return;
      }
      resetForm();
      refresh();
    } catch {
      setFormError("Tidak bisa menghubungi server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCourt = async (id: string) => {
    if (!window.confirm("Hapus lapangan ini?")) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/courts/${id}`, { method: "DELETE" });
      const json = (await res.json()) as ApiResponse<{ deleted: boolean }>;
      if (!res.ok || !json.success) {
        setActionError(json.error ?? "Gagal menghapus lapangan.");
        return;
      }
      if (editingId === id) resetForm();
      refresh();
    } catch {
      setActionError("Tidak bisa menghubungi server. Coba lagi.");
    }
  };

  const updateBookingStatus = async (id: string, status_pesanan: StatusPesanan) => {
    setActionError(null);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status_pesanan }),
      });
      const json = (await res.json()) as ApiResponse<Booking>;
      if (!res.ok || !json.success) {
        setActionError(json.error ?? "Gagal memperbarui status booking.");
        return;
      }
      refresh();
    } catch {
      setActionError("Tidak bisa menghubungi server. Coba lagi.");
    }
  };

  const navItems = [
    { key: "courts" as const, icon: <LayoutDashboard size={16} />, label: "Manage Courts" },
    { key: "bookings" as const, icon: <ListChecks size={16} />, label: "All Bookings" },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <DashboardTopBar title="Admin Portal" />

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-60 bg-[#0f2d52] flex flex-col transition-transform duration-300 md:translate-x-0 md:static ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
          style={{ top: "56px" }}
        >
          <div className="px-5 py-5 border-b border-white/10">
            <p className="text-white/40 text-[10px] font-bold tracking-widest uppercase">Control Panel</p>
            <p className="text-white font-['Rajdhani'] font-bold text-lg mt-0.5">Admin Portal</p>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => { setActiveMenu(item.key); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left ${activeMenu === item.key ? "bg-[#00c2a8] text-white" : "text-white/60 hover:text-white hover:bg-white/10"}`}
              >
                {item.icon}
                <span className="flex-1">{item.label}</span>
              </button>
            ))}
            <Link
              href="/admin/verifikasi"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left text-white/60 hover:text-white hover:bg-white/10"
            >
              <ShieldCheck size={16} />
              <span className="flex-1">Verifikasi Pembayaran</span>
            </Link>
          </nav>
        </aside>

        {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="bg-white border-b border-[#e8edf4] px-4 py-3 flex items-center gap-3 sticky top-14 z-20">
            <button className="md:hidden text-[#0f2d52]" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div className="flex-1">
              <h1 className="font-['Rajdhani'] font-bold text-xl text-[#0f2d52]">
                {navItems.find((n) => n.key === activeMenu)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#5a6a7e]">
              <Calendar size={14} />
              <span className="hidden sm:block font-['JetBrains_Mono']">
                {new Date().toLocaleDateString("en-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
              </span>
            </div>
          </div>

          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            {actionError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle />
                <AlertTitle>Terjadi kesalahan</AlertTitle>
                <AlertDescription>{actionError}</AlertDescription>
              </Alert>
            )}

            {isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : activeMenu === "courts" ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Court form */}
                <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] p-5 h-fit">
                  <h2 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a] mb-4">
                    {editingId ? "Edit Lapangan" : "Tambah Lapangan"}
                  </h2>
                  <form onSubmit={submitCourt} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#5a6a7e] mb-1.5 uppercase tracking-wide">
                        Nama Lapangan
                      </label>
                      <input
                        value={form.nama_lapangan}
                        onChange={(e) => setForm((f) => ({ ...f, nama_lapangan: e.target.value }))}
                        placeholder="Lapangan D - Futsal Outdoor"
                        className="w-full px-3 py-2.5 rounded-lg border border-[#e8edf4] bg-white text-sm text-[#0d1b2a] focus:outline-none focus:ring-2 focus:ring-[#00c2a8]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5a6a7e] mb-1.5 uppercase tracking-wide">
                        Harga per Jam (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.harga_per_jam}
                        onChange={(e) => setForm((f) => ({ ...f, harga_per_jam: e.target.value }))}
                        placeholder="150000"
                        className="w-full px-3 py-2.5 rounded-lg border border-[#e8edf4] bg-white text-sm text-[#0d1b2a] focus:outline-none focus:ring-2 focus:ring-[#00c2a8]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5a6a7e] mb-1.5 uppercase tracking-wide">
                        Foto URL
                      </label>
                      <input
                        value={form.foto_url}
                        onChange={(e) => setForm((f) => ({ ...f, foto_url: e.target.value }))}
                        placeholder="https://..."
                        className="w-full px-3 py-2.5 rounded-lg border border-[#e8edf4] bg-white text-sm text-[#0d1b2a] focus:outline-none focus:ring-2 focus:ring-[#00c2a8]"
                      />
                    </div>

                    {formError && (
                      <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-sm text-red-600">
                        <AlertCircle size={14} className="shrink-0" />
                        {formError}
                      </div>
                    )}

                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 flex items-center justify-center gap-2 bg-[#0f2d52] hover:bg-[#1a3f6f] disabled:opacity-60 text-white py-2.5 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide transition-colors"
                      >
                        {editingId ? <Pencil size={14} /> : <Plus size={14} />}
                        {submitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Lapangan"}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-3 py-2.5 rounded-lg border border-[#e8edf4] text-[#5a6a7e] hover:bg-[#f4f6f9] transition-colors"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Court list */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#e8edf4] flex items-center gap-2">
                    <LayoutDashboard size={15} className="text-[#5a6a7e]" />
                    <h2 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a]">Daftar Lapangan</h2>
                    <span className="ml-auto text-[10px] text-[#5a6a7e] font-bold">{initialCourts.length} lapangan</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-[#f8f9fb] text-[#5a6a7e] text-[11px] font-bold uppercase tracking-widest">
                          <th className="px-5 py-3 text-left">Nama</th>
                          <th className="px-5 py-3 text-left">Harga/Jam</th>
                          <th className="px-5 py-3 text-left">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {initialCourts.map((court, i) => (
                          <tr key={court.id} className={`border-t border-[#f0f3f7] ${i % 2 === 0 ? "bg-white" : "bg-[#fafbfc]"}`}>
                            <td className="px-5 py-3.5 font-semibold text-[#0d1b2a]">{court.nama_lapangan}</td>
                            <td className="px-5 py-3.5 text-[#0f2d52] font-bold">{fmtRupiah(court.harga_per_jam)}</td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => startEdit(court)}
                                  className="flex items-center gap-1 text-xs bg-[#e8f0fb] text-[#0f2d52] px-2.5 py-1.5 rounded-lg font-semibold hover:bg-[#d7e5f7] transition-colors"
                                >
                                  <Pencil size={12} />
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteCourt(court.id)}
                                  className="flex items-center gap-1 text-xs bg-red-50 text-red-600 px-2.5 py-1.5 rounded-lg font-semibold hover:bg-red-100 transition-colors"
                                >
                                  <Trash2 size={12} />
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {initialCourts.length === 0 && (
                          <tr>
                            <td colSpan={3} className="px-5 py-10 text-center text-[#5a6a7e] text-sm">
                              Belum ada lapangan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-[#e8edf4] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#e8edf4] flex items-center gap-2">
                  <ListChecks size={15} className="text-[#5a6a7e]" />
                  <h2 className="font-['Rajdhani'] font-bold text-base text-[#0d1b2a]">All Bookings</h2>
                  <span className="ml-auto text-[10px] text-[#5a6a7e] font-bold">{initialBookings.length} records</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#f8f9fb] text-[#5a6a7e] text-[11px] font-bold uppercase tracking-widest">
                        <th className="px-5 py-3 text-left">Booking ID</th>
                        <th className="px-5 py-3 text-left hidden sm:table-cell">Lapangan</th>
                        <th className="px-5 py-3 text-left hidden md:table-cell">Jadwal</th>
                        <th className="px-5 py-3 text-left">Total</th>
                        <th className="px-5 py-3 text-left">Status</th>
                        <th className="px-5 py-3 text-left">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {initialBookings.map((b, i) => (
                        <tr key={b.id} className={`border-t border-[#f0f3f7] ${i % 2 === 0 ? "bg-white" : "bg-[#fafbfc]"}`}>
                          <td className="px-5 py-3.5">
                            <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#0f2d52] bg-[#e8f0fb] px-2 py-0.5 rounded">{b.id}</span>
                          </td>
                          <td className="px-5 py-3.5 text-[#5a6a7e] text-xs hidden sm:table-cell">
                            {courtsById.get(b.court_id)?.nama_lapangan ?? b.court_id}
                          </td>
                          <td className="px-5 py-3.5 text-[#5a6a7e] text-xs hidden md:table-cell font-['JetBrains_Mono']">
                            {b.tanggal_main} {b.jam_mulai} ({b.durasi}j)
                          </td>
                          <td className="px-5 py-3.5 font-bold text-[#0f2d52] text-sm">{fmtRupiah(b.total_harga)}</td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-flex text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wide ${STATUS_STYLE[b.status_pesanan]}`}>
                              {b.status_pesanan}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            {b.status_pesanan === "MENUNGGU_VERIFIKASI" && (
                              <button
                                onClick={() => updateBookingStatus(b.id, "LUNAS")}
                                className="flex items-center gap-1 text-xs bg-[#00c2a8] text-white px-2.5 py-1.5 rounded-lg font-semibold hover:bg-[#00a893] transition-colors"
                              >
                                <CheckCircle size={12} />
                                Verifikasi (LUNAS)
                              </button>
                            )}
                            {b.status_pesanan === "LUNAS" && (
                              <button
                                onClick={() => updateBookingStatus(b.id, "SELESAI")}
                                className="flex items-center gap-1 text-xs bg-[#0f2d52] text-white px-2.5 py-1.5 rounded-lg font-semibold hover:bg-[#1a3f6f] transition-colors"
                              >
                                <CheckCircle size={12} />
                                Tandai Selesai
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {initialBookings.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-[#5a6a7e] text-sm">
                            Belum ada booking.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
