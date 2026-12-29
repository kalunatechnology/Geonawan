"use client";

import Link from "next/link";
import { useState } from "react";

/**
 * Kotak hitam #0D0D0D di pojok kanan bawah Hero Homepage (sesuai homepage-00.png):
 * - "Dapatkan update terbaru dari Goenawan"
 * - "Berlangganan untuk selalu dapatkan tulisan dan karya terbaru bersama dengan 100+ pembaca pekanan lainnya"
 * - Input putih "Alamat Email" (Enter untuk submit)
 * - "*Lihat Syarat & Ketentuan"
 */
export default function HeroNewsletterBox() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Pembaca Hero", email }),
      });
      setStatus(res.ok ? "ok" : "err");
      if (res.ok) setEmail("");
    } catch {
      setStatus("err");
    }
  }

  return (
    <div className="w-full max-w-[540px] bg-[#0D0D0D] p-8 text-[#F7F7F7] sm:p-11">
      <h2 className="text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl">
        Dapatkan update
        <br />
        terbaru dari
        <br />
        Goenawan
      </h2>

      <p className="mt-5 text-sm leading-relaxed text-[#F7F7F7]/85">
        Berlangganan untuk selalu dapatkan tulisan dan karya terbaru bersama
        dengan 100+ pembaca pekanan lainnya
      </p>

      <form onSubmit={handleSubmit} className="mt-5">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Alamat Email"
          style={{ height: "48px" }}
          className="w-full bg-[#F7F7F7] px-4 text-sm text-[#0D0D0D] placeholder:text-[#565656] focus:outline-none"
        />
        {status === "ok" && (
          <p className="mt-2 text-xs text-emerald-400">
            Terima kasih! Email Anda telah terdaftar.
          </p>
        )}
        {status === "err" && (
          <p className="mt-2 text-xs text-red-400">
            Gagal mendaftar, silakan coba lagi.
          </p>
        )}
      </form>

      <p className="mt-4 text-xs text-[#F7F7F7]/75">
        *Lihat{" "}
        <Link href="/newsletter" className="underline underline-offset-4">
          Syarat &amp; Ketentuan
        </Link>
      </p>
    </div>
  );
}
