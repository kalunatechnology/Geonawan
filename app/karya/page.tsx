import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteContentConfig } from "@/lib/cms/site-config";
import SiteNavbar from "@/components/layout/SiteNavbar";
import NewsletterBand from "@/components/layout/NewsletterBand";
import FloatingCollageCta from "@/components/layout/FloatingCollageCta";
import SiteFooter from "@/components/layout/SiteFooter";
import ResponsiveMedia from "@/components/media/ResponsiveMedia";

export const metadata: Metadata = {
  title: "Karya Utama",
  description:
    "Karya utama, buku, dan proyek kreatif Goenawan Permadi.",
};

export const dynamic = "force-dynamic";

export default async function KaryaPage() {
  const [works, siteCfg] = await Promise.all([
    prisma.work
      .findMany({
        where: { status: "PUBLISHED" },
        include: {
          coverMedia: { include: { variants: true, metadata: true } },
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      })
      .catch(() => []),
    getSiteContentConfig(),
  ]);

  const primaryWork = works.find((w) => w.isPrimary) ?? works[0] ?? null;

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SiteNavbar variant="white" />

      {/* SECTION 1: HERO PUTIH */}
      <section className="bg-white pb-16 pt-6 lg:pb-20 lg:pt-10">
        <div className="mx-auto grid max-w-[1760px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-12 lg:px-14">
          <div className="lg:col-span-6 lg:pt-2">
            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-[#0D0D0D] sm:text-5xl lg:text-6xl">
              {primaryWork?.title || "Karya Utama"}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#565656] sm:text-base">
              {primaryWork?.summary ||
                "Kumpulan buku, esai panjang, dan proyek editorial Goenawan Permadi yang dikelola melalui CMS."}
            </p>

            <div className="mt-6 flex flex-col items-start gap-3.5">
              <Link href="#semua-karya" className="btn-svg-black">
                <span>LIHAT KARYA</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <div className="inline-flex items-center gap-2.5 rounded-full bg-black px-6 py-2.5 text-xs font-bold text-white sm:text-sm">
                <span className="flex items-center gap-0.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-white text-white"
                    />
                  ))}
                </span>
                <span>{primaryWork?.ratingLabel || siteCfg.ratingLabel}</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-10">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold tracking-tight text-[#0D0D0D] sm:text-4xl">
                  {siteCfg.statCopiesValue}
                </span>
                <span className="max-w-[96px] text-[11px] leading-tight font-medium tracking-[0.06em] text-[#565656] uppercase">
                  {siteCfg.statCopiesLabel}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold tracking-tight text-[#0D0D0D] sm:text-4xl">
                  {siteCfg.statProjectsValue}
                </span>
                <span className="max-w-[96px] text-[11px] leading-tight font-medium tracking-[0.06em] text-[#565656] uppercase">
                  {siteCfg.statProjectsLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:flex lg:justify-end">
            <div className="aspect-[633/656] w-full max-w-[460px] overflow-hidden bg-[#D9D9D9] xl:max-w-[520px]">
              {primaryWork?.coverMedia && (
                <ResponsiveMedia
                  mediaId={primaryWork.coverMedia.id}
                  version={primaryWork.coverMedia.version}
                  mimeType={primaryWork.coverMedia.mimeType}
                  width={primaryWork.coverMedia.width}
                  height={primaryWork.coverMedia.height}
                  alt={
                    primaryWork.coverMedia.metadata?.altText ||
                    primaryWork.title
                  }
                  variants={primaryWork.coverMedia.variants}
                  priority
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: #252525 — "Semua Karya" (DARI CMS) */}
      <section
        id="semua-karya"
        className="bg-[#252525] py-24 text-[#F7F7F7] lg:py-32"
      >
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Semua Karya
          </h2>

          {works.length === 0 ? (
            <div className="mt-10 border border-white/15 bg-black/25 p-10 text-center text-sm text-[#F7F7F7]/80">
              Belum ada data Karya atau Buku. Tambahkan melalui{" "}
              <Link href="/admin/works" className="underline text-white">
                CMS Admin → Karya &amp; Buku
              </Link>
              .
            </div>
          ) : (
            <div className="mt-14 divide-y divide-white/15">
              {works.map((work) => (
                <div
                  key={work.id}
                  className="grid grid-cols-1 items-center gap-12 py-16 first:pt-0 lg:grid-cols-12"
                >
                  <div className="lg:col-span-5">
                    <div className="aspect-[633/656] w-full max-w-[540px] overflow-hidden bg-[#D9D9D9]">
                      {work.coverMedia ? (
                        <ResponsiveMedia
                          mediaId={work.coverMedia.id}
                          version={work.coverMedia.version}
                          mimeType={work.coverMedia.mimeType}
                          width={work.coverMedia.width}
                          height={work.coverMedia.height}
                          alt={work.coverMedia.metadata?.altText || work.title}
                          variants={work.coverMedia.variants}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src="/images/design/article-page-image1_7_1855-ada58b.webp"
                          alt={work.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <p className="text-lg font-medium text-[#F7F7F7]/85">
                      {work.year}
                    </p>
                    <h3 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
                      {work.title}
                    </h3>
                    {work.summary && (
                      <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F7F7F7]/75">
                        {work.summary}
                      </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      {work.ratingLabel && (
                        <div className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-xs font-bold text-white sm:text-sm">
                          <span className="flex items-center gap-0.5">
                            {[0, 1, 2, 3, 4].map((i) => (
                              <Star
                                key={i}
                                className="h-3.5 w-3.5 fill-white text-white"
                              />
                            ))}
                          </span>
                          <span>{work.ratingLabel}</span>
                        </div>
                      )}

                      {work.externalUrl ? (
                        <a
                          href={work.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-svg-outline-light"
                        >
                          <span>LIHAT KARYA</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <Link href="/articles" className="btn-svg-outline-light">
                          <span>LIHAT KARYA</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <NewsletterBand theme="monochrome" authorLabel="Goenawan" />
      <FloatingCollageCta />
      <SiteFooter theme="monochrome" />
    </div>
  );
}
