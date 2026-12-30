import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/seo/brand";
import { buildPageMetadata } from "@/lib/seo";
import SectionPageJsonLd from "@/components/seo/SectionPageJsonLd";
import SiteNavbar from "@/components/layout/SiteNavbar";
import NewsletterBand from "@/components/layout/NewsletterBand";
import SiteFooter from "@/components/layout/SiteFooter";
import ResponsiveMedia from "@/components/media/ResponsiveMedia";

export const metadata: Metadata = buildPageMetadata({
  title: "Artikel",
  description:
    "Arsip lengkap artikel, esai refleksi, dan pemikiran media Goenawan Permadi yang dikelompokkan rapi berdasarkan kategori.",
  path: "/articles",
  image: BRAND.articleFallbackImage,
});

export const dynamic = "force-dynamic";

function formatShortDate(date: Date | string | null | undefined) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatMonthYear(date: Date | string | null | undefined) {
  if (!date) return "";
  return new Date(date)
    .toLocaleDateString("id-ID", { month: "short", year: "numeric" })
    .toUpperCase();
}

export default async function ArticlesIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}) {
  const { category: activeSlug, q, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const perPage = 12;

  const [categories, allPublished] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }).catch(() => []),
    prisma.article
      .findMany({
        where: {
          status: "PUBLISHED",
          kind: "ARTICLE",
          ...(activeSlug
            ? { categories: { some: { category: { slug: activeSlug } } } }
            : {}),
          ...(q
            ? {
                OR: [
                  { title: { contains: q } },
                  { excerpt: { contains: q } },
                ],
              }
            : {}),
        },
        include: {
          author: { select: { name: true } },
          featuredMedia: { include: { variants: true, metadata: true } },
          categories: { include: { category: true } },
        },
        orderBy: { publishedAt: "desc" },
      })
      .catch(() => []),
  ]);

  type ArticleItem = (typeof allPublished)[number];
  const grouped = new Map<
    string,
    { name: string; slug: string; items: ArticleItem[] }
  >();
  for (const article of allPublished) {
    const primaryCat = article.categories[0]?.category;
    const key = primaryCat ? primaryCat.slug : "umum";
    const name = primaryCat ? primaryCat.name.toUpperCase() : "ARTIKEL";
    if (!grouped.has(key)) grouped.set(key, { name, slug: key, items: [] });
    grouped.get(key)!.items.push(article);
  }

  const categoryBlocks = Array.from(grouped.values()).slice(0, 3);
  const totalPages = Math.max(1, Math.ceil(allPublished.length / perPage));
  const paginatedArticles = allPublished.slice(
    (page - 1) * perPage,
    page * perPage,
  );

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SectionPageJsonLd
        id="articles-page-schema"
        path="/articles"
        title="Artikel"
        description="Arsip lengkap artikel, esai refleksi, dan pemikiran media Goenawan Permadi yang dikelompokkan rapi berdasarkan kategori."
        pageType="CollectionPage"
        breadcrumbs={[
          { name: "Beranda", href: "/" },
          { name: "Artikel", href: "/articles" },
        ]}
      />
      <SiteNavbar variant="white" />

      {/* BLOK KATEGORI DINAMIS DARI CMS */}
      {categoryBlocks.length > 0 && (
        <section className="bg-white py-10 lg:py-16">
          <div className="mx-auto max-w-[1760px] space-y-20 px-6 lg:px-14">
            {categoryBlocks.map((section) => {
              const lead = section.items[0];
              const sideItems = section.items.slice(1, 5);

              return (
                <div key={section.slug}>
                  <h2 className="mb-6 text-2xl font-bold tracking-tight text-[#0D0D0D] uppercase sm:text-3xl">
                    {section.name}
                  </h2>

                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <Link
                      href={`/articles/${lead.slug}`}
                      className={`group block ${
                        sideItems.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
                      }`}
                    >
                      <div className="aspect-[1082/572] w-full overflow-hidden bg-[#D9D9D9]">
                        {lead.featuredMedia ? (
                          <ResponsiveMedia
                            mediaId={lead.featuredMedia.id}
                            version={lead.featuredMedia.version}
                            mimeType={lead.featuredMedia.mimeType}
                            width={lead.featuredMedia.width}
                            height={lead.featuredMedia.height}
                            alt={
                              lead.featuredMedia.metadata?.altText || lead.title
                            }
                            variants={lead.featuredMedia.variants}
                            priority
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <img
                            src="/images/design/article-page-image1_7_1855-ada58b.webp"
                            alt={lead.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                          />
                        )}
                      </div>
                      <h3 className="mt-5 text-3xl font-bold tracking-tight text-[#0D0D0D] group-hover:underline sm:text-4xl">
                        {lead.title}
                      </h3>
                      {lead.publishedAt && (
                        <p className="mt-2.5 text-xs font-bold tracking-[0.12em] text-[#0D0D0D] uppercase">
                          DIPUBLIKASIKAN PADA{" "}
                          <span className="font-extrabold">
                            {formatShortDate(lead.publishedAt)}
                          </span>
                        </p>
                      )}
                    </Link>

                    {sideItems.length > 0 && (
                      <div className="flex flex-col gap-5 lg:col-span-5">
                        {sideItems.map((article) => (
                          <Link
                            key={article.id}
                            href={`/articles/${article.slug}`}
                            className="group flex items-center gap-5"
                          >
                            <div className="aspect-[280/180] w-[190px] shrink-0 overflow-hidden bg-[#D9D9D9] sm:w-[240px]">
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
                                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <img
                                  src="/images/design/article-page-image1_7_1855-ada58b.webp"
                                  alt={article.title}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                              )}
                            </div>
                            <div>
                              <h4 className="text-xl font-bold leading-snug text-[#0D0D0D] group-hover:underline">
                                {article.title}
                              </h4>
                              {article.publishedAt && (
                                <p className="mt-1.5 text-[10px] font-bold tracking-[0.12em] text-[#565656] uppercase">
                                  DIPUBLIKASIKAN PADA{" "}
                                  {formatShortDate(article.publishedAt)}
                                </p>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION ARSIP */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <h2 className="text-4xl font-bold tracking-tight text-[#0D0D0D] sm:text-5xl">
            Arsip
          </h2>

          <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/articles"
                style={{ minWidth: "86px", height: "41px" }}
                className={`inline-flex items-center justify-center border border-black px-4 text-xs font-bold tracking-[0.14em] uppercase transition ${
                  !activeSlug
                    ? "bg-black text-white"
                    : "bg-white text-black hover:bg-black hover:text-white"
                }`}
              >
                FILTER
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/articles?category=${cat.slug}`}
                  style={{ height: "41px" }}
                  className={`inline-flex items-center justify-center border border-black px-4 text-xs font-bold tracking-[0.14em] uppercase transition ${
                    activeSlug === cat.slug
                      ? "bg-black text-white"
                      : "bg-white text-black hover:bg-black hover:text-white"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <form
              action="/articles"
              method="GET"
              className="relative w-full sm:w-[278px]"
            >
              {activeSlug && (
                <input type="hidden" name="category" value={activeSlug} />
              )}
              <input
                type="text"
                name="q"
                defaultValue={q ?? ""}
                placeholder="Cari Artikel"
                style={{ height: "54px" }}
                className="w-full rounded-full border border-black bg-[#F7F7F7] pl-5 pr-12 text-sm text-[#0D0D0D] placeholder:text-[#565656] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Cari Artikel"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-black"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {paginatedArticles.length === 0 ? (
            <div className="mt-10 border border-black/15 bg-[#F7F7F7] p-14 text-center">
              <p className="text-lg font-bold text-[#0D0D0D]">
                Belum ada artikel yang dipublikasikan.
              </p>
              <p className="mt-2 text-sm text-[#565656]">
                Tambahkan dan publikasikan artikel melalui{" "}
                <Link href="/admin/articles/new" className="underline text-black">
                  CMS Admin → Artikel &amp; Blog
                </Link>
                .
              </p>
            </div>
          ) : (
            <>
              <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {paginatedArticles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/articles/${article.slug}`}
                    className="group block"
                  >
                    <div className="aspect-[400/267] w-full overflow-hidden bg-[#D9D9D9]">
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
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <img
                          src="/images/design/article-page-image1_7_1855-ada58b.webp"
                          alt={article.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#0D0D0D] group-hover:underline">
                      {article.title}
                    </h3>
                    {article.publishedAt && (
                      <p className="mt-1.5 text-[11px] font-bold tracking-[0.12em] text-[#0D0D0D] uppercase">
                        DIPUBLIKASIKAN{" "}
                        <span className="font-extrabold">
                          {formatMonthYear(article.publishedAt)}
                        </span>
                      </p>
                    )}
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-14 flex items-center justify-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .slice(0, 5)
                    .map((p) => (
                      <Link
                        key={p}
                        href={`/articles?${new URLSearchParams({
                          ...(activeSlug ? { category: activeSlug } : {}),
                          ...(q ? { q } : {}),
                          page: String(p),
                        }).toString()}`}
                        style={{ width: "47px", height: "47px" }}
                        className={`inline-flex items-center justify-center border border-black text-sm font-bold transition ${
                          p === page
                            ? "bg-black text-white"
                            : "bg-white text-black hover:bg-black hover:text-white"
                        }`}
                      >
                        {p}
                      </Link>
                    ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <NewsletterBand theme="monochrome" authorLabel="Goenawan" />
      <SiteFooter theme="monochrome" />
    </div>
  );
}
