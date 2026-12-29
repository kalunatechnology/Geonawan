"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

/**
 * Contact Form persis sesuai contact-page-full.png:
 * - Judul "Contact Us"
 * - NAMA* ("Your Name") & ALAMAT EMAIL* ("hello@brand.com") sejajar
 * - PESAN ("Tulis pesan atau catatan di sini")
 * - Tombol hitam "KIRIM PESAN ->"
 */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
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
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "Gagal mengirim pesan.",
        });
      } else {
        setStatus({
          type: "success",
          message:
            data.message ||
            "Terima kasih! Pesan Anda telah diterima dan akan segera ditindaklanjuti.",
        });
        setName("");
        setEmail("");
        setMessage("");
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
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-bold tracking-[0.12em] text-[#171717] uppercase"
          >
            NAMA*
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            style={{ height: "64px" }}
            className="mt-2.5 w-full border border-[#171717] bg-white px-5 text-sm text-[#171717] placeholder:text-[#5D5D5D] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-bold tracking-[0.12em] text-[#171717] uppercase"
          >
            ALAMAT EMAIL*
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="hello@brand.com"
            style={{ height: "64px" }}
            className="mt-2.5 w-full border border-[#171717] bg-white px-5 text-sm text-[#171717] placeholder:text-[#5D5D5D] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-bold tracking-[0.12em] text-[#171717] uppercase"
        >
          PESAN
        </label>
        <textarea
          id="contact-message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tulis pesan atau catatan di sini"
          style={{ height: "151px" }}
          className="mt-2.5 w-full resize-none border border-[#AAAAAA] bg-white p-5 text-sm text-[#171717] placeholder:text-[#565656] focus:border-[#171717] focus:outline-none"
        />
      </div>

      {status.type === "error" && (
        <p className="border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {status.message}
        </p>
      )}

      {status.type === "success" && (
        <div className="flex items-start gap-3 border border-black bg-[#F7F7F7] px-4 py-3.5 text-xs font-medium text-[#171717]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{status.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{ minWidth: "152px", height: "41px" }}
        className="btn-svg-black disabled:opacity-60"
      >
        <span>{loading ? "MENGIRIM..." : "KIRIM PESAN"}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
