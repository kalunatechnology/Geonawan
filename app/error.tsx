"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Page Error]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F5] px-6 py-20 text-[#0D0D0D]">
      <div className="w-full max-w-xl border border-black/10 bg-white p-8 text-center shadow-xs sm:p-12">
        <div className="mx-auto w-full max-w-[320px] overflow-hidden">
          <img
            src="/images/page-error.svg"
            alt="Terjadi kesalahan pada halaman"
            className="h-auto w-full"
          />
        </div>

        <p className="mt-7 text-xs font-bold tracking-[0.22em] text-[#355143] uppercase">
          Terjadi Kendala
        </p>
        <h1 className="mt-2.5 text-3xl font-bold tracking-[-0.035em] text-[#0D0D0D] sm:text-4xl">
          Halaman Gagal Dimuat
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#565656]">
          Terjadi kesalahan saat memproses halaman ini. Silakan coba muat ulang
          beberapa saat lagi atau kembali ke beranda.
        </p>

        {error?.digest && (
          <p className="mt-4 font-mono text-[11px] text-[#565656]/75">
            Kode Referensi: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-svg-black"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Coba Muat Ulang</span>
          </button>
          <Link href="/" className="btn-svg-outline-dark">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
