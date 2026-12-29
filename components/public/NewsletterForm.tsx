"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

/**
 * Form Newsletter Hero (sesuai newsletter-full.png):
 * - Deskripsi
 * - Input "Alamat Email" (height 50px, #F7F7F7, border black)
 * - Tombol "BERLANGGANAN ->" (185x41, hitam)
 * - "*Lihat Syarat & Ketentuan"
 */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "idle" });

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Pembaca Newsletter", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "Gagal mendaftar newsletter.",
        });
      } else {
        setStatus({
          type: "success",
          message:
            data.message ||
            "Terima kasih! Alamat email Anda telah terdaftar di Newsletter Goenawan.",
        });
        setEmail("");
      }
    } catch {
      setStatus({
        type: "error",
        message: "Terjadi kesalahan jaringan. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        id="nl-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Alamat Email"
        style={{ height: "50px" }}
        className="w-full border border-black bg-[#F7F7F7] px-4 text-sm text-[#0D0D0D] placeholder:text-[#565656] focus:outline-none"
      />

      {status.type === "error" && (
        <p className="border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {status.message}
        </p>
      )}

      {status.type === "success" && (
        <div className="flex items-start gap-3 border border-black bg-[#F7F7F7] px-4 py-3.5 text-xs font-medium text-[#0D0D0D]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{status.message}</span>
        </div>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={loading}
          style={{ minWidth: "185px", height: "41px" }}
          className="btn-svg-black disabled:opacity-60"
        >
          <span>{loading ? "MEMPROSES..." : "BERLANGGANAN"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <p className="text-xs text-[#565656]">
        *Lihat{" "}
        <Link href="/newsletter" className="underline underline-offset-4">
          Syarat &amp; Ketentuan
        </Link>
      </p>
    </form>
  );
}
