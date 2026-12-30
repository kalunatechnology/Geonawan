"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-6 text-[#0D0D0D]">
        <div className="w-full max-w-md border border-black/15 bg-white p-8 text-center">
          <img
            src="/images/page-error.svg"
            alt="Kesalahan sistem"
            className="mx-auto w-full max-w-[280px]"
          />
          <h1 className="mt-6 text-2xl font-bold">Terjadi Kesalahan Sistem</h1>
          <p className="mt-2 text-sm text-[#565656]">
            Sistem mengalami gangguan sementara. Silakan muat ulang halaman.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 inline-flex h-11 items-center justify-center bg-black px-6 text-xs font-bold tracking-[0.12em] text-white uppercase hover:bg-[#252525]"
          >
            Muat Ulang
          </button>
        </div>
      </body>
    </html>
  );
}
