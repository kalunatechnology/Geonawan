"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { dpopFetch } from "@/lib/auth/dpop-client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await dpopFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login gagal");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F5F5F5] lg:grid-cols-12">
      {/* Left Editorial Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0D0D0D] p-12 text-[#F7F7F7] lg:col-span-5 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, #355143 0%, transparent 55%), radial-gradient(circle at 80% 85%, #355143 0%, transparent 50%)",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white font-serif text-xl font-black text-[#0D0D0D]">
              GP
            </span>
            <div>
              <p className="text-sm font-bold tracking-[0.12em] uppercase">
                Goenawan Permadi
              </p>
              <p className="text-xs text-white/60">Content &amp; Media CMS</p>
            </div>
          </Link>
        </div>

        <div className="relative z-10 space-y-5">
          <p className="text-xs font-bold tracking-[0.2em] text-[#8BB59E] uppercase">
            Editorial Panel
          </p>
          <h2 className="text-4xl font-semibold leading-[1.12] tracking-[-0.035em] text-white">
            Kelola Artikel, Blog, Karya, dan Media dalam Satu Ruang.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-white/70">
            Ruang kerja redaksi untuk menulis, menyunting, mengatur arsip karya,
            serta mengelola pustaka gambar website Goenawan Permadi.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-white/50">
          <span>© {new Date().getFullYear()} Goenawan Permadi</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-white/80 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Website</span>
          </Link>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-7">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0D0D0D] font-serif text-base font-black text-white">
                GP
              </span>
              <span className="text-sm font-bold tracking-tight text-[#0D0D0D]">
                Goenawan CMS
              </span>
            </Link>
            <Link href="/" className="text-xs font-semibold text-[#355143] underline">
              Website ↗
            </Link>
          </div>

          <div className="border border-black/10 bg-white p-8 shadow-sm sm:p-10">
            <div className="mb-8">
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#355143] uppercase">
                Administrator Sign In
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-[#0D0D0D]">
                Masuk ke Panel CMS
              </h1>
              <p className="mt-2 text-sm text-[#565656]">
                Gunakan akun Admin atau Editor yang terdaftar pada sistem.
              </p>
            </div>

            {error && (
              <div className="mb-6 border-l-4 border-red-600 bg-red-50 px-4 py-3 text-xs leading-relaxed font-medium text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold tracking-[0.12em] text-[#171717] uppercase"
                >
                  Alamat Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@goenawanermadi.com"
                  className="mt-2 h-12 w-full border border-[#171717]/30 bg-[#F7F7F7] px-4 text-sm text-[#0D0D0D] placeholder:text-[#565656]/70 focus:border-[#355143] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold tracking-[0.12em] text-[#171717] uppercase"
                >
                  Password
                </label>
                <div className="relative mt-2">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password Anda"
                    className="h-12 w-full border border-[#171717]/30 bg-[#F7F7F7] pl-4 pr-11 text-sm text-[#0D0D0D] placeholder:text-[#565656]/70 focus:border-[#355143] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#565656] hover:text-[#0D0D0D]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2.5 bg-[#355143] text-xs font-bold tracking-[0.14em] text-[#F7F7F7] uppercase transition hover:bg-[#273D32] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>MEMVERIFIKASI...</span>
                  </>
                ) : (
                  <>
                    <span>MASUK KE DASHBOARD</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
