import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteContentConfig } from "@/lib/cms/site-config";
import { BRAND } from "@/lib/seo/brand";
import { buildHomeWebPageGraph, buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import SiteNavbar from "@/components/layout/SiteNavbar";
import HeroNewsletterBox from "@/components/public/HeroNewsletterBox";
import NewsletterBand from "@/components/layout/NewsletterBand";
import SiteFooter from "@/components/layout/SiteFooter";
import ResponsiveMedia from "@/components/media/ResponsiveMedia";
import { AnimatedCounter, ScrollReveal } from "@/components/motion/ScrollReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: `${BRAND.name} | ${BRAND.tagline}`,
  description: BRAND.description,
  path: "/",
  absoluteTitle: true,
});

function formatMonthYear(date: Date | string | null | undefined) {
  if (!date) return "";
  return new Date(date)
    .toLocaleDateString("id-ID", { month: "short", year: "numeric" })
    .toUpperCase();
}

export default async function HomePage() {
  const [articles, primaryWork, siteCfg] = await Promise.all([
    prisma.article
      .findMany({
        where: { status: "PUBLISHED" },
        include: {
          author: { select: { name: true } },
          featuredMedia: { include: { variants: true, metadata: true } },
          categories: { include: { category: true } },
        },
        orderBy: [{ isPopular: "desc" }, { publishedAt: "desc" }],
        take: 4,
      })
      .catch(() => []),
    prisma.work
      .findFirst({
        where: { status: "PUBLISHED" },
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
      })
      .catch(() => null),
    getSiteContentConfig(),
  ]);

  const latestArticle = articles[0] ?? null;

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <JsonLd id="home-webpage-schema" data={buildHomeWebPageGraph()} />
      <main>
      {/* SECTION 1: HERO 1920x1080 */}
      <section className="relative flex min-h-[88vh] flex-col justify-end overflow-hidden bg-[#555555] text-[#F7F7F7]">
        <SiteNavbar variant="hero-overlay" />

        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/design/homepage-image0_1_50-9c4887.webp"
            alt="Goenawan Permadi"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/25" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1760px] px-6 pt-36 lg:px-14">
          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div className="max-w-xl pb-12 lg:pb-24 lg:pl-24">
              <h1 className="mm-hero-in text-5xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[72px]">
                {siteCfg.heroTitle}
              </h1>
              <p className="mm-hero-in-delay-1 mt-5 text-xs leading-relaxed text-white/90 sm:text-sm">
                {siteCfg.heroBio}
              </p>
              <p className="mm-hero-in-delay-2 mt-5 text-sm font-medium tracking-[0.06em] text-white/95 uppercase">
                {siteCfg.heroMotto}
              </p>
            </div>

            <div className="mm-hero-in-delay-2 lg:self-end">
              <HeroNewsletterBox />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: #252525 — KARYA GOENAWAN */}
      <section className="bg-[#252525] py-32 text-[#F7F7F7] lg:py-44">
        <ScrollReveal className="mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="inline-block -rotate-1 bg-white px-4 py-1.5 text-3xl font-extrabold tracking-tight text-[#252525] transition-transform duration-500 hover:rotate-0 sm:text-5xl">
              KARYA
            </span>
            <span className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              GOENAWAN
            </span>
          </div>

          <div className="mt-10 inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#0D0D0D] transition-transform duration-300 hover:scale-[1.03] sm:text-base">
            <span className="flex items-center gap-0.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star
                  key={i}
                  className="h-4 w-4 fill-[#252525] text-[#252525]"
                />
              ))}
            </span>
            <span>{primaryWork?.ratingLabel || siteCfg.ratingLabel}</span>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-10 sm:gap-14">
            <div className="flex items-center gap-3 text-left">
              <AnimatedCounter
                value={siteCfg.statCopiesValue}
                className="text-4xl font-bold tracking-tight text-white sm:text-5xl"
              />
              <span className="max-w-[96px] text-[11px] leading-tight font-medium tracking-[0.06em] text-[#F7F7F7]/80 uppercase">
                {siteCfg.statCopiesLabel}
              </span>
            </div>

            <div className="flex items-center gap-3 text-left">
              <AnimatedCounter
                value={siteCfg.statProjectsValue}
                className="text-4xl font-bold tracking-tight text-white sm:text-5xl"
              />
              <span className="max-w-[96px] text-[11px] leading-tight font-medium tracking-[0.06em] text-[#F7F7F7]/80 uppercase">
                {siteCfg.statProjectsLabel}
              </span>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION 3: #000000 — ABOUT */}
      <section className="bg-black py-24 text-[#F7F7F7] lg:py-32">
        <div className="mx-auto grid max-w-[1760px] grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:px-14">
          <ScrollReveal variant="fade-up" className="lg:col-span-6">
            <p className="text-xl font-bold text-white">About</p>
            <h2 className="mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-white uppercase sm:text-5xl lg:text-6xl">
              &ldquo;{siteCfg.homeAboutQuote}&rdquo;
            </h2>
            <p className="mt-6 text-xs font-medium tracking-[0.12em] text-[#F7F7F7]/80 uppercase sm:text-sm">
              {siteCfg.homeAboutSubtitle}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/about" className="btn-svg-white">
                <span>BACA CERITA SAYA</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/principle" className="btn-svg-outline-light">
                <span>PRINSIP SAYA</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="scale-settle" delayMs={120} className="lg:col-span-6">
            <div className="mm-img-wrap aspect-[929/812] w-full bg-white">
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Goenawan Permadi"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 4: FULL-BLEED PHOTO — KARYA UTAMA GOENAWAN + ARTIKEL TERAKHIR */}
      <section className="relative flex min-h-[85vh] flex-col justify-between overflow-hidden bg-[#252525] py-20 text-[#F7F7F7] lg:py-28">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/design/homepage-image0_1_50-9c4887.webp"
            alt="Karya Utama Goenawan"
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/25" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1760px] px-6 text-center lg:px-14">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Karya Utama
            <br />
            Goenawan
          </h2>
          <p className="mt-4 text-lg font-medium text-white/95 sm:text-2xl">
            {primaryWork?.title || "Konsultan Media Jawa Tengah"}
          </p>
        </div>

        {latestArticle && (
          <div className="relative z-10 mx-auto mt-20 w-full max-w-[1760px] px-6 lg:px-14">
            <Link
              href={`/articles/${latestArticle.slug}`}
              className="group mx-auto flex max-w-[660px] items-center gap-6 bg-black/45 p-3 backdrop-blur-xs transition hover:bg-black/65"
            >
              <div className="h-[140px] w-[140px] shrink-0 overflow-hidden bg-[#F7F7F7] sm:h-[180px] sm:w-[180px]">
                {latestArticle.featuredMedia ? (
                  <ResponsiveMedia
                    mediaId={latestArticle.featuredMedia.id}
                    version={latestArticle.featuredMedia.version}
                    mimeType={latestArticle.featuredMedia.mimeType}
                    width={latestArticle.featuredMedia.width}
                    height={latestArticle.featuredMedia.height}
                    alt={
                      latestArticle.featuredMedia.metadata?.altText ||
                      latestArticle.title
                    }
                    variants={latestArticle.featuredMedia.variants}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src="/images/design/article-page-image1_7_1855-ada58b.webp"
                    alt={latestArticle.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex-1 pr-4">
                <p className="text-[10px] font-bold tracking-[0.18em] text-white/80 uppercase">
                  ARTIKEL TERAKHIR
                </p>
                <h3 className="mt-1.5 text-2xl font-bold leading-snug text-white group-hover:underline sm:text-3xl">
                  {latestArticle.title}
                </h3>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-white/85">
                  <span>{latestArticle.readingTime || 5} min read</span>
                  {latestArticle.publishedAt && (
                    <span className="border-l border-white/40 pl-4">
                      {new Date(latestArticle.publishedAt).toLocaleDateString(
                        "id-ID",
                        { day: "numeric", month: "long", year: "numeric" },
                      )}
                    </span>
                  )}
                  <span className="font-semibold">
                    {latestArticle.author?.name || "Goenawan Permadi"}
                  </span>
                </div>
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* SECTION 5: #252525 — ARTIKEL / POPULER 4-KOLOM */}
      <section className="bg-[#252525] py-24 text-[#F7F7F7] lg:py-28">
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <h2 className="text-5xl font-medium tracking-[-0.04em] text-white sm:text-6xl">
            Artikel
          </h2>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 text-lg font-normal text-[#F7F7F7]/90 sm:text-2xl">
            <span>Baca hasil Karya Goenawan</span>
            <span>Sejak 2010</span>
          </div>

          <h3 className="mt-12 text-2xl font-medium text-white sm:text-3xl">
            Populer
          </h3>

          {articles.length === 0 ? (
            <div className="mt-8 border border-white/15 bg-black/25 p-10 text-center">
              <p className="text-sm text-[#F7F7F7]/80">
                Belum ada artikel yang dipublikasikan. Kelola dan publikasikan
                artikel melalui{" "}
                <Link href="/admin/articles" className="underline">
                  CMS Admin
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {articles.map((article, idx) => (
                <ScrollReveal key={article.id} delayMs={idx * 90}>
                  <Link
                    href={`/articles/${article.slug}`}
                    className="group block"
                  >
                    <div className="mm-img-wrap aspect-[400/267] w-full bg-[#D9D9D9]">
                      {article.featuredMedia ? (
                        <ResponsiveMedia
                          mediaId={article.featuredMedia.id}
                          version={article.featuredMedia.version}
                          mimeType={article.featuredMedia.mimeType}
                          width={article.featuredMedia.width}
                          height={article.featuredMedia.height}
                          alt={
                            article.featuredMedia.metadata?.altText ||
                            article.title
                          }
                          variants={article.featuredMedia.variants}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src="/images/design/article-page-image1_7_1855-ada58b.webp"
                          alt={article.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <h4 className="mt-4 text-xl font-normal tracking-[-0.025em] text-white transition-opacity group-hover:opacity-80">
                      {article.title}
                    </h4>
                    {article.publishedAt && (
                      <p className="mt-1.5 text-[11px] font-medium tracking-[0.12em] text-[#F7F7F7]/80 uppercase">
                        DIPUBLIKASIKAN{" "}
                        <span className="font-bold text-white">
                          {formatMonthYear(article.publishedAt)}
                        </span>
                      </p>
                    )}
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          )}

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link
              href="/articles"
              style={{ minWidth: "280px", height: "52px" }}
              className="btn-svg-outline-light"
            >
              <span>LIHAT SEMUA ARTIKEL</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/karya"
              style={{ height: "52px" }}
              className="btn-svg-outline-light"
            >
              <span>KARYA UTAMA</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/contact"
              style={{ height: "52px" }}
              className="btn-svg-outline-light"
            >
              <span>HUBUNGI GOENAWAN</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <NewsletterBand theme="monochrome" authorLabel="Goenawan" />
      </main>
      <SiteFooter theme="monochrome" />
    </div>
  );
}
