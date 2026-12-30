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
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export const metadata: Metadata = buildPageMetadata({
  title: "Prinsipil",
  description:
    "Kumpulan prinsip hidup, kejujuran intelektual, dan nilai kepemimpinan yang menjadi kompas setiap karya Goenawan Permadi.",
  path: "/principle",
});

export const dynamic = "force-dynamic";

export default async function PrinciplePage() {
  const [points, siteCfg] = await Promise.all([
    prisma.principleItem
      .findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] })
      .catch(() => []),
    getSiteContentConfig(),
  ]);

  const topPoints = points.slice(0, 2);
  const bottomPoints = points.slice(2);

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SectionPageJsonLd
        id="principle-page-schema"
        path="/principle"
        title="Prinsipil"
        description="Kumpulan prinsip hidup, kejujuran intelektual, dan nilai kepemimpinan yang menjadi kompas setiap karya Goenawan Permadi."
        pageType="WebPage"
        breadcrumbs={[
          { name: "Beranda", href: "/" },
          { name: "Prinsipil", href: "/principle" },
        ]}
      />
      <SiteNavbar variant="white" />

      {/* SECTION 1: PUTIH — "Tentang Goen/Prinsipil" */}
      <section className="bg-white py-16 text-center lg:py-24">
        <div className="mx-auto max-w-4xl px-6">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-[#0D0D0D] sm:text-6xl">
            Tentang Goen/Prinsipil
          </h1>
        </div>
      </section>

      {points.length === 0 ? (
        <section className="bg-[#252525] py-24 text-center text-[#F7F7F7]">
          <div className="mx-auto max-w-xl px-6">
            <p className="text-sm text-[#F7F7F7]/80">
              Belum ada poin prinsipil yang ditambahkan. Kelola melalui{" "}
              <Link href="/admin/principles" className="underline text-white">
                CMS Admin → Prinsipil
              </Link>
              .
            </p>
          </div>
        </section>
      ) : (
        <>
          {topPoints.map((pt, idx) => (
            <section
              key={pt.id}
              className={`py-28 text-[#F7F7F7] lg:py-36 ${
                idx % 2 === 0 ? "bg-[#252525]" : "bg-black"
              }`}
            >
              <ScrollReveal className="mx-auto max-w-2xl px-6">
                <h2 className="text-3xl font-bold text-white sm:text-4xl">
                  {pt.title}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#F7F7F7]/85 sm:text-lg">
                  {pt.summary}
                </p>
              </ScrollReveal>
            </section>
          ))}

          {/* 3 FOTO POTRET BERDAMPINGAN */}
          <section className="bg-[#252525] py-24 lg:py-32">
            <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-6 px-6 md:grid-cols-3 lg:px-14">
              <div className="aspect-[473/595] overflow-hidden bg-[#D9D9D9]">
                <img
                  src="/images/design/article-page-image1_7_1855-ada58b.webp"
                  alt="Prinsip 1"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="aspect-[473/595] overflow-hidden bg-[#D9D9D9] md:mt-6">
                <img
                  src="/images/design/article-page-image1_7_1855-ada58b.webp"
                  alt="Prinsip 2"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="aspect-[473/595] overflow-hidden bg-[#D9D9D9] md:mt-12">
                <img
                  src="/images/design/article-page-image1_7_1855-ada58b.webp"
                  alt="Prinsip 3"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </section>

          {bottomPoints.map((pt, idx) => {
            const isLight = idx % 2 === 0;
            return (
              <section
                key={pt.id}
                className={`py-28 lg:py-36 ${
                  isLight ? "bg-white text-[#0D0D0D]" : "bg-black text-[#F7F7F7]"
                }`}
              >
                <ScrollReveal className="mx-auto max-w-2xl px-6">
                  <h2
                    className={`text-3xl font-bold sm:text-4xl ${
                      isLight ? "text-[#0D0D0D]" : "text-white"
                    }`}
                  >
                    {pt.title}
                  </h2>
                  <p
                    className={`mt-5 text-base leading-relaxed sm:text-lg ${
                      isLight ? "text-[#565656]" : "text-[#F7F7F7]/85"
                    }`}
                  >
                    {pt.summary}
                  </p>
                </ScrollReveal>
              </section>
            );
          })}
        </>
      )}

      {/* QUOTE DARI GOENAWAN */}
      <section className="bg-[#252525] py-28 text-[#F7F7F7] lg:py-36">
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <h2 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white uppercase sm:text-6xl">
            {siteCfg.principleCtaQuote}
          </h2>
          <p className="mt-6 max-w-xl text-xl font-medium tracking-wide text-white/90 uppercase sm:text-2xl">
            {siteCfg.principleCtaSubtitle}
          </p>
          <div className="mt-9">
            <Link href="/karya" className="btn-svg-white">
              <span>LIHAT KARYA GOEN</span>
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
