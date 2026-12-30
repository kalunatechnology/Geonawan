import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteContentConfig } from "@/lib/cms/site-config";
import { buildPageMetadata } from "@/lib/seo";
import SectionPageJsonLd from "@/components/seo/SectionPageJsonLd";
import SiteNavbar from "@/components/layout/SiteNavbar";
import NewsletterBand from "@/components/layout/NewsletterBand";
import SiteFooter from "@/components/layout/SiteFooter";
import ResponsiveMedia from "@/components/media/ResponsiveMedia";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export const metadata: Metadata = buildPageMetadata({
  title: "Tentang Goenawan",
  description:
    "Profil lengkap, latar belakang jurnalisme, dan lini masa perjalanan hidup Goenawan Permadi dalam merawat gagasan publik.",
  path: "/about",
});

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [timelineItems, aboutPrinciples, siteCfg] = await Promise.all([
    prisma.lifeTimeline
      .findMany({
        include: { media: { include: { variants: true, metadata: true } } },
        orderBy: [{ sortOrder: "asc" }, { year: "asc" }],
      })
      .catch(() => []),
    prisma.principleItem
      .findMany({
        where: { showOnAbout: true },
        orderBy: [{ sortOrder: "asc" }],
        take: 3,
      })
      .catch(() => []),
    getSiteContentConfig(),
  ]);

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SectionPageJsonLd
        id="about-page-schema"
        path="/about"
        title="Tentang Goenawan"
        description="Profil lengkap, latar belakang jurnalisme, dan lini masa perjalanan hidup Goenawan Permadi dalam merawat gagasan publik."
        pageType="AboutPage"
        breadcrumbs={[
          { name: "Beranda", href: "/" },
          { name: "Tentang Goenawan", href: "/about" },
        ]}
      />
      <SiteNavbar variant="white" />

      {/* SECTION 1: KOLASE 3 FOTO + "Tentang Goenawan" (proporsi persis about.svg) */}
      <section className="bg-white py-10 lg:py-16">
        <div className="mx-auto max-w-[1920px] px-6 lg:px-0">
          <div className="hidden lg:relative lg:block lg:aspect-[1920/1480] lg:w-full">
            <div
              className="absolute aspect-square overflow-hidden bg-[#D9D9D9]"
              style={{ left: "9.58%", top: "3%", width: "27.86%" }}
            >
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Goenawan 1"
                className="h-full w-full object-cover"
              />
            </div>

            <div
              className="absolute aspect-square overflow-hidden bg-[#D9D9D9]"
              style={{ right: "3.96%", top: "27%", width: "24.64%" }}
            >
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Goenawan 2"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            <div
              className="absolute z-10 -translate-y-1/2"
              style={{ left: "11.6%", top: "51.5%", maxWidth: "56%" }}
            >
              <h1
                className="font-semibold leading-none tracking-[-0.045em] text-[#0D0D0D]"
                style={{ fontSize: "clamp(3rem, 5.4vw, 6.5rem)" }}
              >
                Tentang Goenawan
              </h1>
            </div>

            <div
              className="absolute aspect-square overflow-hidden bg-[#D9D9D9]"
              style={{ left: "12.81%", top: "63%", width: "24.64%" }}
            >
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Goenawan 3"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-8 lg:hidden">
            <div className="aspect-square w-full max-w-[420px] overflow-hidden bg-[#D9D9D9]">
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Goenawan 1"
                className="h-full w-full object-cover"
              />
            </div>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-[#0D0D0D] sm:text-5xl">
              Tentang Goenawan
            </h1>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square overflow-hidden bg-[#D9D9D9]">
                <img
                  src="/images/design/article-page-image1_7_1855-ada58b.webp"
                  alt="Goenawan 2"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="aspect-square overflow-hidden bg-[#D9D9D9]">
                <img
                  src="/images/design/article-page-image1_7_1855-ada58b.webp"
                  alt="Goenawan 3"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: #252525 — DUA PARAGRAF DIAGONAL */}
      <section className="bg-[#252525] py-24 text-[#F7F7F7] lg:py-32">
        <div className="mx-auto max-w-[1760px] space-y-20 px-6 lg:px-14">
          <p className="max-w-2xl text-lg leading-relaxed text-[#F7F7F7]/90 sm:text-xl">
            Sepanjang perjalanan profesional dan kepenulisannya, Goenawan
            Permadi memadukan ketajaman analisis jurnalistik dengan kehangatan
            bertutur untuk merawat akal sehat di ruang publik.
          </p>

          <p className="ml-auto max-w-2xl text-lg leading-relaxed text-[#F7F7F7]/90 sm:text-xl">
            Melalui buku, esai, dan pendampingan media di Jawa Tengah, seluruh
            karya dan prinsip yang dipegang dihimpun di situs ini sebagai ruang
            belajar dan arsip pemikiran lintas generasi.
          </p>
        </div>
      </section>

      {/* SECTION 3: #000000 — 3 FOTO POTRET BERDAMPINGAN */}
      <section className="bg-black py-24 lg:py-32">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-6 px-6 md:grid-cols-3 lg:px-14">
          <div className="aspect-[473/595] overflow-hidden bg-[#D9D9D9]">
            <img
              src="/images/design/article-page-image1_7_1855-ada58b.webp"
              alt="Potret 1"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="aspect-[473/595] overflow-hidden bg-[#D9D9D9] md:mt-6">
            <img
              src="/images/design/article-page-image1_7_1855-ada58b.webp"
              alt="Potret 2"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="aspect-[473/595] overflow-hidden bg-[#D9D9D9] md:mt-12">
            <img
              src="/images/design/article-page-image1_7_1855-ada58b.webp"
              alt="Potret 3"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* SECTION 4: PUTIH — RINGKASAN PRINSIP DARI CMS */}
      {aboutPrinciples.length > 0 && (
        <section className="bg-white py-24 text-[#0D0D0D] lg:py-32">
          <div className="mx-auto grid max-w-[1760px] grid-cols-1 gap-12 px-6 md:grid-cols-3 lg:px-14">
            {aboutPrinciples.map((item) => (
              <div key={item.id}>
                <h2 className="text-3xl font-bold tracking-tight text-[#0D0D0D] sm:text-4xl">
                  {item.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#565656]">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 5: #000000 — PERJALANAN HIDUP GOEN (DARI CMS) */}
      <section className="bg-black py-24 text-[#F7F7F7] lg:py-32">
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Perjalanan Hidup Goen
          </h2>

          {timelineItems.length === 0 ? (
            <div className="mt-10 border border-white/15 p-10 text-center text-sm text-white/70">
              Belum ada data perjalanan hidup. Tambahkan melalui{" "}
              <Link href="/admin/timeline" className="underline text-white">
                CMS Admin → Perjalanan Hidup
              </Link>
              .
            </div>
          ) : (
            <div className="mt-14 divide-y divide-white/20">
              {timelineItems.map((item) => (
                <ScrollReveal
                  key={item.id}
                  className="grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-12"
                >
                  <div className="lg:col-span-5">
                    <p className="text-4xl font-bold text-white sm:text-5xl">
                      {item.year}
                    </p>
                    <p className="mt-4 text-lg font-medium tracking-wide text-white/90 uppercase">
                      {item.label}
                    </p>
                    {item.description && (
                      <p className="mt-2 text-sm text-white/70">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-7 lg:flex lg:justify-end">
                    <div className="mm-img-wrap aspect-[700/400] w-full max-w-[700px] bg-[#D9D9D9]">
                      {item.media ? (
                        <ResponsiveMedia
                          mediaId={item.media.id}
                          version={item.media.version}
                          mimeType={item.media.mimeType}
                          width={item.media.width}
                          height={item.media.height}
                          alt={item.media.metadata?.altText || item.label}
                          variants={item.media.variants}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src="/images/design/article-page-image1_7_1855-ada58b.webp"
                          alt={`${item.year} ${item.label}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6: #252525 — QUOTE CTA */}
      <section className="bg-[#252525] py-28 text-[#F7F7F7] lg:py-36">
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <h2 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white uppercase sm:text-6xl">
            &ldquo;{siteCfg.aboutCtaQuote}&rdquo;
          </h2>
          <p className="mt-6 max-w-xl text-xl font-medium tracking-wide text-white/90 uppercase sm:text-2xl">
            {siteCfg.aboutCtaSubtitle}
          </p>
          <div className="mt-9">
            <Link href="/karya" className="btn-svg-white">
              <span>LIHAT KARYA GOENAWAN</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <NewsletterBand theme="monochrome" authorLabel="Goenawan" />
      <SiteFooter theme="monochrome" />
    </div>
  );
}
