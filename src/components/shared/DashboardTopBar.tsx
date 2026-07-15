"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Logo } from "./Logo";

// A route-aware top bar for the /admin, /owner and /pelanggan dashboards.
// Visually reuses the original migrated Navbar styling, adapted to work
// with real Next.js routing instead of the old in-memory `page` state.
export function DashboardTopBar({ title, userName }: { title: string; userName?: string }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0f2d52] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <Logo light />
        <div className="flex items-center gap-3 min-w-0">
          <span className="hidden sm:block text-white/70 text-sm font-['Rajdhani'] font-semibold tracking-wide truncate">
            {title}
          </span>
          {userName && (
            <span className="hidden md:block text-white/80 text-sm truncate max-w-[140px]">{userName}</span>
          )}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-white/20 text-white/70 hover:text-white hover:border-white/50 text-sm font-semibold transition-colors disabled:opacity-50 shrink-0"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
