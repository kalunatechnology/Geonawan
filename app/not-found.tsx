import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import SiteNavbar from "@/components/layout/SiteNavbar";
import SiteFooter from "@/components/layout/SiteFooter";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0D0D0D]">
      <SiteNavbar variant="white" />

      <main className="flex flex-1 items-center justify-center px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto w-full max-w-[360px] overflow-hidden border border-black/10">
            <img
              src="/images/not-found.svg"
              alt="Halaman tidak ditemukan"
              className="h-auto w-full"
            />
          </div>

          <p className="mt-8 text-xs font-bold tracking-[0.22em] text-[#355143] uppercase">
            Error 404
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.035em] text-[#0D0D0D] sm:text-5xl">
            Halaman Tidak Ditemukan
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#565656] sm:text-base">
            Maaf, halaman atau artikel yang Anda cari tidak tersedia, sudah
            dipindahkan, atau alamat URL-nya tidak tepat.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn-svg-black">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
            <Link href="/articles" className="btn-svg-outline-dark">
              <span>Lihat Artikel</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter theme="monochrome" />
    </div>
  );
}
