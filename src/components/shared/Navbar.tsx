"use client";

import { useState } from "react";
import { User, LogOut, X, Menu } from "lucide-react";
import type { Page } from "@/types/booking";
import { Logo } from "./Logo";

// ─── Navbar ───────────────────────────────────────────────────────────────────
export function Navbar({
  page,
  setPage,
  loggedIn,
  userName,
  onLogout,
}: {
  page: Page;
  setPage: (p: Page) => void;
  loggedIn: boolean;
  userName?: string;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (page === "login") return null;

  const links: { label: string; page: Page }[] = [
    { label: "Dashboard", page: "user" },
    { label: "Admin", page: "admin" },
    { label: "Analytics", page: "analytics" },
    { label: "E-Invoice", page: "invoice" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#0f2d52] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <button onClick={() => setPage("home")} className="outline-none">
          <Logo light />
        </button>
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <button
              key={l.page}
              onClick={() => setPage(l.page)}
              className={`px-4 py-1.5 rounded text-sm font-['Rajdhani'] font-semibold tracking-wide transition-colors ${
                page === l.page
                  ? "bg-[#00c2a8] text-white"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              {l.label}
            </button>
          ))}
          {userName && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-white/10 text-white/80 text-sm">
              <User size={13} />
              <span className="font-semibold max-w-[100px] truncate">{userName}</span>
            </div>
          )}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-white/20 text-white/70 hover:text-white hover:border-white/50 text-sm font-semibold transition-colors"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
        <button
          className="md:hidden text-white"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden bg-[#0a1f3a] border-t border-white/10 px-4 py-2 flex flex-col gap-1">
          {links.map((l) => (
            <button
              key={l.page}
              onClick={() => { setPage(l.page); setOpen(false); }}
              className={`px-3 py-2 rounded text-sm font-['Rajdhani'] font-semibold text-left transition-colors ${
                page === l.page ? "bg-[#00c2a8] text-white" : "text-white/80 hover:bg-white/10"
              }`}
            >
              {l.label}
            </button>
          ))}
          <button
            onClick={() => { onLogout(); setOpen(false); }}
            className="flex items-center gap-2 px-3 py-2 rounded text-sm font-semibold text-white/70 hover:text-white hover:bg-white/10 text-left"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
