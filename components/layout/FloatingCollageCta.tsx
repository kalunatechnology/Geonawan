import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollParallax, ScrollReveal } from "@/components/motion/ScrollReveal";

/**
 * Blok #252525 dengan 3 foto melayang + judul tengah "Baca Artikel dari Goenawan" + tombol outline "BACA SEMUA ARTIKEL ->"
 * Menggunakan rasio & koordinat persentase presisi dari kanvas 1920x904 (Karya.svg & Newsletter.svg)
 */
export default function FloatingCollageCta() {
  return (
    <section className="relative overflow-hidden bg-[#252525] text-[#F7F7F7]">
      {/* Desktop: Skala proporsional 1920x860 agar tidak pernah menabrak teks/tombol */}
      <div className="relative hidden aspect-[1920/860] w-full lg:block">
        {/* Foto 1 — Kiri Atas (x: 202, w: 324 -> left: 10.52%, width: 16.88%) */}
        <div
          className="absolute aspect-[324/206]"
          style={{ left: "10.52%", top: "10%", width: "16.88%" }}
        >
          <ScrollParallax speed={-28} className="h-full w-full">
            <ScrollReveal variant="scale-settle" delayMs={60} className="mm-img-wrap h-full w-full bg-[#D9D9D9]">
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Arsip Visual 1"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </ScrollReveal>
          </ScrollParallax>
        </div>

        {/* Foto 2 — Kanan Tengah-Atas (x: 1280, w: 396 -> left: 66.67%, width: 20.63%) */}
        <div
          className="absolute aspect-[396/253]"
          style={{ left: "66.67%", top: "17%", width: "20.63%" }}
        >
          <ScrollParallax speed={32} className="h-full w-full">
            <ScrollReveal variant="scale-settle" delayMs={150} className="mm-img-wrap h-full w-full bg-[#D9D9D9]">
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Arsip Visual 2"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </ScrollReveal>
          </ScrollParallax>
        </div>

        {/* Foto 3 — Kiri Bawah (x: 336, w: 332 -> left: 17.5%, width: 17.29%) */}
        <div
          className="absolute aspect-[332/212]"
          style={{ left: "17.5%", bottom: "10%", width: "17.29%" }}
        >
          <ScrollParallax speed={22} className="h-full w-full">
            <ScrollReveal variant="scale-settle" delayMs={220} className="mm-img-wrap h-full w-full bg-[#D9D9D9]">
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Arsip Visual 3"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </ScrollReveal>
          </ScrollParallax>
        </div>

        {/* Teks & Tombol Tengah persis di atas komposisi */}
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <ScrollReveal variant="fade-up" delayMs={100}>
            <h2
              className="font-semibold tracking-[-0.035em] text-[#F7F7F7]"
              style={{ fontSize: "clamp(2.25rem, 3.6vw, 4.25rem)" }}
            >
              Baca Artikel dari Goenawan
            </h2>
            <div className="mt-7">
              <Link
                href="/articles"
                style={{ minWidth: "225px", height: "41px" }}
                className="btn-svg-outline-light"
              >
                <span>BACA SEMUA ARTIKEL</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Mobile & Tablet (< lg) */}
      <div className="px-6 py-20 text-center lg:hidden">
        <h2 className="text-3xl font-semibold tracking-[-0.035em] text-[#F7F7F7] sm:text-4xl">
          Baca Artikel dari Goenawan
        </h2>
        <div className="mt-7">
          <Link
            href="/articles"
            style={{ minWidth: "225px", height: "41px" }}
            className="btn-svg-outline-light"
          >
            <span>BACA SEMUA ARTIKEL</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
