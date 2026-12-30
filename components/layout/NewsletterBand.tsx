"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface NewsletterBandProps {
  theme?: "monochrome" | "green";
  authorLabel?: string;
}

/**
 * Newsletter Band (1920x500) identik dengan referensi SVG:
 * - Kiri: "Dapatkan update terbaru dari Goenawan" (Figtree Regular 400, rapat)
 * - Tengah: Foto persegi 400x400 dengan padding vertikal proporsional
 * - Kanan: Deskripsi + input "Alamat Email" + tombol "BERLANGGANAN ->" sejajar "*Lihat Syarat & Ketentuan"
 */
export default function NewsletterBand({
  theme = "monochrome",
  authorLabel = "Goenawan",
}: NewsletterBandProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const isGreen = theme === "green";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "idle" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Pembaca Website", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "Gagal berlangganan.",
        });
      } else {
        setStatus({
          type: "success",
          message: data.message || "Terima kasih telah berlangganan!",
        });
        setEmail("");
      }
    } catch {
      setStatus({ type: "error", message: "Kesalahan jaringan." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className={`py-10 lg:py-12 ${isGreen ? "bg-[#F5F5F5]" : "bg-white"}`}
    >
      <ScrollReveal className="mx-auto grid max-w-[1760px] grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:px-14">
        {/* Kiri: Judul Figtree Regular */}
        <div className="lg:col-span-4 lg:pl-8">
          <h2
            className={`max-w-[340px] text-3xl font-normal leading-[1.14] tracking-[-0.035em] sm:text-[42px] ${
              isGreen ? "text-[#355143]" : "text-[#0D0D0D]"
            }`}
          >
            Dapatkan update terbaru dari {authorLabel}
          </h2>
        </div>

        {/* Tengah: Foto 400x400 */}
        <div className="lg:col-span-3">
          <div className="mx-auto aspect-square w-full max-w-[360px] overflow-hidden bg-[#D9D9D9]">
            <img
              src="/images/design/article-page-image1_7_1855-ada58b.webp"
              alt={`Update dari ${authorLabel}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Kanan: Deskripsi + Input + Tombol + Syarat & Ketentuan */}
        <div className="lg:col-span-5 lg:pl-4">
          <p className="max-w-lg text-[15px] leading-snug font-normal text-[#252525]">
            Berlangganan untuk selalu dapatkan tulisan dan karya terbaru bersama
            dengan 100+ pembaca pekanan lainnya
          </p>

          <form onSubmit={handleSubmit} className="mt-5 max-w-[600px] space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Alamat Email"
              style={{ height: "48px" }}
              className={`w-full border bg-[#F7F7F7] px-4 text-sm text-[#0D0D0D] placeholder:text-[#565656] focus:outline-none ${
                isGreen ? "border-[#355143]" : "border-black"
              }`}
            />

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="submit"
                disabled={loading}
                style={{ minWidth: "184px", height: "41px" }}
                className={isGreen ? "btn-svg-green" : "btn-svg-black"}
              >
                <span>{loading ? "MEMPROSES..." : "BERLANGGANAN"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <Link
                href="/newsletter"
                className="text-xs text-[#565656] underline-offset-4 hover:underline"
              >
                *Lihat <span className="underline">Syarat &amp; Ketentuan</span>
              </Link>
            </div>

            {status.type === "error" && (
              <p className="text-xs font-medium text-red-600">
                {status.message}
              </p>
            )}
            {status.type === "success" && (
              <p
                className={`flex items-center gap-2 text-xs font-medium ${
                  isGreen ? "text-[#355143]" : "text-black"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{status.message}</span>
              </p>
            )}
          </form>
        </div>
      </ScrollReveal>
    </section>
  );
}
