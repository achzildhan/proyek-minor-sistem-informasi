"use client";

import { useState } from "react";
import { Eye, EyeOff, LogIn, Mail, Lock, User, Phone, ArrowRight, AlertCircle } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import type { Role } from "@/lib/types";

export interface AuthenticatedUser {
  id: string;
  nama_lengkap: string;
  email: string;
  no_hp: string;
  role: Role;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// ─── PAGE: Login / Register ───────────────────────────────────────────────────
export function LoginPage({ onSuccess }: { onSuccess: (user: AuthenticatedUser) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [noHp, setNoHp] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    if (mode === "register" && (!name || !noHp)) { setError("Please fill in your name and phone number."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }

    setLoading(true);
    try {
      if (mode === "register") {
        const registerRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nama_lengkap: name, email, no_hp: noHp, password }),
        });
        const registerJson = (await registerRes.json()) as ApiResponse<AuthenticatedUser>;
        if (!registerRes.ok || !registerJson.success) {
          setError(registerJson.error ?? "Registration failed.");
          return;
        }
      }

      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const loginJson = (await loginRes.json()) as ApiResponse<AuthenticatedUser>;
      if (!loginRes.ok || !loginJson.success || !loginJson.data) {
        setError(loginJson.error ?? "Email atau password salah.");
        return;
      }

      onSuccess(loginJson.data);
    } catch {
      setError("Tidak bisa menghubungi server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left: cinematic photo panel ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=900&h=1200&fit=crop&auto=format"
          alt="Indoor futsal court with dramatic lighting"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#020d1a]/90 via-[#0f2d52]/60 to-transparent" />
        {/* teal vignette bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#00c2a8]/20 to-transparent" />

        {/* Content overlay */}
        <div className="relative z-10 flex flex-col justify-between p-10 w-full">
          <Logo size="lg" light />
          <div>
            <p className="text-[#00c2a8] font-['Rajdhani'] font-semibold tracking-widest text-sm uppercase mb-3">
              Premium Futsal Booking
            </p>
            <h2 className="text-white font-['Rajdhani'] font-bold text-4xl leading-tight mb-4">
              Play hard.<br />Book smart.
            </h2>
            <p className="text-white/50 text-sm leading-relaxed max-w-xs">
              Real-time availability, instant confirmation, and seamless payment — all in one place.
            </p>
            <div className="mt-8 flex items-center gap-6">
              {[["3", "Fields"], ["500+", "Bookings"], ["98%", "Verified"]].map(([n, l]) => (
                <div key={l}>
                  <p className="text-white font-['Rajdhani'] font-bold text-2xl leading-none">{n}</p>
                  <p className="text-white/40 text-xs mt-0.5">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Right: form panel ── */}
      <div className="flex-1 flex items-center justify-center bg-[#f4f6f9] px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8">
            <Logo size="md" />
          </div>

          {/* Mode toggle */}
          <div className="flex bg-white rounded-xl border border-[#e8edf4] p-1 mb-8 shadow-sm">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-['Rajdhani'] font-bold tracking-wide transition-all ${
                  mode === m
                    ? "bg-[#0f2d52] text-white shadow-sm"
                    : "text-[#5a6a7e] hover:text-[#0f2d52]"
                }`}
              >
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <h1 className="font-['Rajdhani'] font-bold text-3xl text-[#0f2d52] mb-1">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-[#5a6a7e] text-sm mb-7">
            {mode === "login"
              ? "Sign in to manage your bookings."
              : "Join Gatsu Sport Center today."}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-[#5a6a7e] mb-1.5 uppercase tracking-wide">
                  Full Name
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aab4c2]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rafi Ananda"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-[#e8edf4] bg-white text-sm text-[#0d1b2a] placeholder:text-[#c8d3e0] focus:outline-none focus:ring-2 focus:ring-[#00c2a8] focus:border-transparent transition"
                  />
                </div>
              </div>
            )}

            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-[#5a6a7e] mb-1.5 uppercase tracking-wide">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aab4c2]" />
                  <input
                    type="tel"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    placeholder="e.g. 081234567890"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-[#e8edf4] bg-white text-sm text-[#0d1b2a] placeholder:text-[#c8d3e0] focus:outline-none focus:ring-2 focus:ring-[#00c2a8] focus:border-transparent transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#5a6a7e] mb-1.5 uppercase tracking-wide">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aab4c2]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-[#e8edf4] bg-white text-sm text-[#0d1b2a] placeholder:text-[#c8d3e0] focus:outline-none focus:ring-2 focus:ring-[#00c2a8] focus:border-transparent transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#5a6a7e] uppercase tracking-wide">
                  Password
                </label>
                {mode === "login" && (
                  <button type="button" className="text-xs text-[#00c2a8] hover:underline font-semibold">
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aab4c2]" />
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-[#e8edf4] bg-white text-sm text-[#0d1b2a] placeholder:text-[#c8d3e0] focus:outline-none focus:ring-2 focus:ring-[#00c2a8] focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#aab4c2] hover:text-[#5a6a7e] transition-colors"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-sm text-red-600">
                <AlertCircle size={14} className="shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-['Rajdhani'] font-bold text-base tracking-wide transition-all mt-2 ${
                loading
                  ? "bg-[#aab4c2] text-white cursor-not-allowed"
                  : "bg-[#0f2d52] hover:bg-[#1a3f6f] text-white shadow-lg hover:shadow-xl active:scale-[0.98]"
              }`}
            >
              {loading ? (
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <>
                  {mode === "login" ? <LogIn size={16} /> : <ArrowRight size={16} />}
                  {mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#aab4c2] mt-8">
            By signing in you agree to our{" "}
            <span className="text-[#00c2a8] hover:underline cursor-pointer">Terms</span>{" "}
            &amp;{" "}
            <span className="text-[#00c2a8] hover:underline cursor-pointer">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
