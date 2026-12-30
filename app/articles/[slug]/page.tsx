import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { prisma } from "@/lib/prisma";
import type { ContentBlock } from "@/lib/cms/blocks";
import { BRAND, SITE_URL } from "@/lib/seo/brand";
import { ORG_ID, PERSON_ID } from "@/lib/seo";
import SectionPageJsonLd from "@/components/seo/SectionPageJsonLd";
import SiteNavbar from "@/components/layout/SiteNavbar";
import NewsletterBand from "@/components/layout/NewsletterBand";
import SiteFooter from "@/components/layout/SiteFooter";
import ResponsiveMedia from "@/components/media/ResponsiveMedia";
import { ReadingProgressBar } from "@/components/motion/ScrollReveal";

export const dynamic = "force-dynamic";

function formatMonthYear(date: Date | string | null | undefined) {
  if (!date) return "DES 2020";
  return new Date(date)
    .toLocaleDateString("id-ID", { month: "short", year: "numeric" })
    .toUpperCase();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      ogMedia: { include: { variants: true } },
      featuredMedia: { include: { variants: true } },
    },
  });

  if (!article || article.status !== "PUBLISHED") {
    return { title: "Artikel Tidak Ditemukan" };
  }

  const title = article.metaTitle || article.title;
  const description = article.metaDescription || article.excerpt || BRAND.description;
  const ogMedia = article.ogMedia || article.featuredMedia;
  const ogImageUrl = ogMedia
    ? ogMedia.id.startsWith("seed_editorial_")
      ? `${SITE_URL}/images/editorial/editorial-${ogMedia.id.replace("seed_editorial_", "")}.webp`
      : `${SITE_URL}/media/${ogMedia.id}/v${ogMedia.version}/large.webp`
    : BRAND.articleFallbackImage;
  const canonicalUrl = article.canonicalUrl || `${SITE_URL}/articles/${article.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: article.ogTitle || title,
      description: article.ogDescription || description,
      type: "article",
      locale: BRAND.locale,
      url: canonicalUrl,
      siteName: BRAND.name,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.ogTitle || title,
      description: article.ogDescription || description,
      images: [ogImageUrl],
    },
  };
}

/**
 * Article Page sesuai Article Page.svg (article-page-full.png):
 * - Tema #F5F5F5 + #355143 Forest Green
 * - Judul + meta DIPUBLIKASIKAN ... OLEH ...
 * - Banner ilustrasi 1760x800
 * - Layout 2 kolom: Kiri (8 col) artikel + subjudul hijau, Kanan (4 col) daftar kutipan/referensi [1]
 * - Bagian "Baca Artikel Lain" 4 kolom
 * - NewsletterBand ("Om Goen", hijau) + Footer hijau #355143
 */
export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      author: { select: { name: true } },
      featuredMedia: { include: { variants: true, metadata: true } },
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  });

  if (!article || article.status !== "PUBLISHED") {
    notFound();
  }

  const blocks = (Array.isArray(article.contentJson)
    ? article.contentJson
    : []) as ContentBlock[];

  const referencedMediaIds = new Set<string>();
  const footnotes: { text: string; attribution?: string }[] = [];

  for (const b of blocks) {
    if (b.type === "image" && b.mediaId) referencedMediaIds.add(b.mediaId);
    if (b.type === "gallery")
      b.items.forEach((it) => referencedMediaIds.add(it.mediaId));
    if (b.type === "quote") {
      footnotes.push({ text: b.text, attribution: b.attribution });
    }
  }

  const [mediaRecords, relatedArticles] = await Promise.all([
    referencedMediaIds.size
      ? prisma.mediaAsset.findMany({
          where: { id: { in: Array.from(referencedMediaIds) }, deletedAt: null },
          include: { variants: true, metadata: true },
        })
      : Promise.resolve([]),
    prisma.article
      .findMany({
        where: {
          status: "PUBLISHED",
          id: { not: article.id },
        },
        include: {
          featuredMedia: { include: { variants: true, metadata: true } },
        },
        orderBy: { publishedAt: "desc" },
        take: 4,
      })
      .catch(() => []),
  ]);

  const mediaMap = new Map(mediaRecords.map((m) => [m.id, m]));

  const savedFootnotes = Array.isArray(article.footnotesJson)
    ? (article.footnotesJson as Array<{ text?: string; source?: string }>)
        .filter((f) => f && typeof f.text === "string" && f.text.trim())
        .map((f) => ({ text: f.text!.trim(), attribution: f.source || "" }))
    : [];

  const sidebarNotes =
    savedFootnotes.length > 0 ? savedFootnotes : footnotes;

  const articleImageUrl = article.featuredMedia
    ? article.featuredMedia.id.startsWith("seed_editorial_")
      ? `${SITE_URL}/images/editorial/editorial-${article.featuredMedia.id.replace("seed_editorial_", "")}.webp`
      : `${SITE_URL}/media/${article.featuredMedia.id}/v${article.featuredMedia.version}/large.webp`
    : BRAND.articleFallbackImage;
  const isBlog = article.kind === "BLOG";

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#355143]">
      <SectionPageJsonLd
        id="article-detail-schema"
        path={`/articles/${article.slug}`}
        title={article.metaTitle || article.title}
        description={article.metaDescription || article.excerpt || BRAND.description}
        pageType="ItemPage"
        breadcrumbs={[
          { name: "Beranda", href: "/" },
          { name: isBlog ? "Newsletter" : "Artikel", href: isBlog ? "/newsletter" : "/articles" },
          { name: article.title, href: `/articles/${article.slug}` },
        ]}
        extraNodes={[
          {
            "@type": isBlog ? "BlogPosting" : "Article",
            "@id": `${SITE_URL}/articles/${article.slug}#article`,
            headline: article.title,
            description: article.metaDescription || article.excerpt || BRAND.description,
            image: [articleImageUrl],
            datePublished: (article.publishedAt || article.createdAt).toISOString(),
            dateModified: article.updatedAt.toISOString(),
            author: { "@id": PERSON_ID, name: article.author.name },
            publisher: { "@id": ORG_ID },
            mainEntityOfPage: { "@id": `${SITE_URL}/articles/${article.slug}#webpage` },
          },
        ]}
      />

      <ReadingProgressBar color="#355143" />
      <SiteNavbar variant="article-green" />

      <main className="mm-scroll-content bg-[#F5F5F5]">

      {/* HEADER + BANNER 1760x800 */}
      <section className="bg-[#F5F5F5] pt-8 lg:pt-12">
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <h1 className="mm-hero-in max-w-5xl text-3xl font-bold leading-tight tracking-tight text-[#355143] sm:text-5xl">
            {article.title}
          </h1>

          <p className="mm-hero-in-delay-1 mt-4 flex flex-wrap gap-6 text-xs font-bold tracking-[0.14em] text-[#355143]/80 uppercase">
            <span>
              DIPUBLIKASIKAN{" "}
              <strong className="font-extrabold text-[#355143]">
                {formatMonthYear(article.publishedAt)}
              </strong>
            </span>
            <span>
              OLEH{" "}
              <strong className="font-extrabold text-[#355143]">
                {article.author.name}
              </strong>
            </span>
          </p>

          <figure className="mt-8 aspect-[1760/800] w-full overflow-hidden bg-[#D9D9D9]">
            {article.featuredMedia ? (
              <ResponsiveMedia
                mediaId={article.featuredMedia.id}
                version={article.featuredMedia.version}
                mimeType={article.featuredMedia.mimeType}
                width={article.featuredMedia.width}
                height={article.featuredMedia.height}
                alt={article.featuredMedia.metadata?.altText || article.title}
                variants={article.featuredMedia.variants}
                priority
                sizes="(max-width: 1760px) 100vw, 1760px"
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src="/images/design/article-page-image0_7_1855-b7dda0.webp"
                alt={article.title}
                className="h-full w-full object-cover"
              />
            )}
          </figure>
        </div>
      </section>

      {/* BODY 2 KOLOM: Kiri (8 col) Artikel + Kanan (4 col) Daftar Kutipan [1] */}
      <article className="mx-auto max-w-[1760px] px-6 py-16 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* Kolom Kiri: Isi Artikel */}
          <div className="space-y-6 text-base leading-[1.85] text-[#355143] lg:col-span-8">
            {blocks.map((block) => {
              if (block.type === "heading") {
                const Tag =
                  block.level === 2 ? "h2" : block.level === 3 ? "h3" : "h4";
                return (
                  <Tag
                    key={block.id}
                    className="pt-3 text-2xl font-bold leading-snug tracking-tight text-[#355143] sm:text-3xl"
                  >
                    {block.text}
                  </Tag>
                );
              }

              if (block.type === "paragraph") {
                return (
                  <div key={block.id} className="prose max-w-none text-[#355143]">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {block.text}
                    </ReactMarkdown>
                  </div>
                );
              }

              if (block.type === "list") {
                const ListTag = block.style === "ordered" ? "ol" : "ul";
                return (
                  <ListTag
                    key={block.id}
                    className={`space-y-2 pl-6 ${
                      block.style === "ordered" ? "list-decimal" : "list-disc"
                    }`}
                  >
                    {block.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ListTag>
                );
              }

              if (block.type === "quote") {
                return (
                  <blockquote
                    key={block.id}
                    className="border-l-4 border-[#355143] bg-white px-6 py-4 italic text-[#355143]"
                  >
                    <p>{block.text}</p>
                    {block.attribution && (
                      <footer className="mt-2 text-xs font-bold not-italic">
                        — {block.attribution}
                      </footer>
                    )}
                  </blockquote>
                );
              }

              if (block.type === "image") {
                const media = mediaMap.get(block.mediaId);
                if (!media) return null;
                return (
                  <figure key={block.id} className="my-6">
                    <ResponsiveMedia
                      mediaId={media.id}
                      version={media.version}
                      mimeType={media.mimeType}
                      width={media.width}
                      height={media.height}
                      alt={
                        block.altText ||
                        media.metadata?.altText ||
                        article.title
                      }
                      variants={media.variants}
                      className="w-full object-cover"
                    />
                    {block.caption && (
                      <figcaption className="mt-2 text-xs text-[#355143]/70">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              }

              if (block.type === "gallery") {
                return (
                  <div
                    key={block.id}
                    className={`grid gap-4 ${
                      block.columns === 2
                        ? "grid-cols-1 sm:grid-cols-2"
                        : "grid-cols-1 sm:grid-cols-3"
                    }`}
                  >
                    {block.items.map((item, i) => {
                      const media = mediaMap.get(item.mediaId);
                      if (!media) return null;
                      return (
                        <figure key={i}>
                          <ResponsiveMedia
                            mediaId={media.id}
                            version={media.version}
                            mimeType={media.mimeType}
                            width={media.width}
                            height={media.height}
                            alt={media.metadata?.altText || article.title}
                            variants={media.variants}
                            className="aspect-square w-full object-cover"
                          />
                          {item.caption && (
                            <figcaption className="mt-1.5 text-xs text-[#355143]/70">
                              {item.caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    })}
                  </div>
                );
              }

              return null;
            })}

            {/* Penanda akhir artikel berputar */}
            <div className="flex items-center gap-3 pt-8 text-[#355143]/70">
              <span
                aria-hidden="true"
                className="mm-spin inline-block text-2xl leading-none font-bold select-none"
              >
                ✻
              </span>
              <span className="h-px flex-1 bg-[#355143]/20" />
            </div>
          </div>

          {/* Kolom Kanan: Daftar Kutipan [1] jika diisi di CMS */}
          {sidebarNotes.length > 0 && (
            <aside className="space-y-6 lg:col-span-4 lg:pl-8">
              {sidebarNotes.map((note, idx) => (
                <div
                  key={idx}
                  className="text-xs leading-relaxed text-[#355143]/80"
                >
                  <span className="font-bold text-[#355143]">[{idx + 1}]</span>{" "}
                  &ldquo;{note.text}&rdquo;{" "}
                  {note.attribution && (
                    <span className="italic">{note.attribution}</span>
                  )}
                </div>
              ))}
            </aside>
          )}
        </div>
      </article>

      {/* "Baca Artikel Lain" 4 Kolom */}
      {relatedArticles.length > 0 && (
        <section className="bg-[#F5F5F5] py-14 lg:py-20">
          <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
            <h2
              data-reveal=""
              className="text-3xl font-bold tracking-tight text-[#355143] sm:text-4xl"
            >
              Baca Artikel Lain
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/articles/${rel.slug}`}
                  className="group block"
                >
                  <div className="aspect-[400/267] w-full overflow-hidden bg-[#D9D9D9]">
                    {rel.featuredMedia ? (
                      <ResponsiveMedia
                        mediaId={rel.featuredMedia.id}
                        version={rel.featuredMedia.version}
                        mimeType={rel.featuredMedia.mimeType}
                        width={rel.featuredMedia.width}
                        height={rel.featuredMedia.height}
                        alt={rel.featuredMedia.metadata?.altText || rel.title}
                        variants={rel.featuredMedia.variants}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <img
                        src="/images/design/article-page-image1_7_1855-ada58b.webp"
                        alt={rel.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#355143] group-hover:underline">
                    {rel.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] font-bold tracking-[0.12em] text-[#355143]/80 uppercase">
                    DIPUBLIKASIKAN{" "}
                    <span className="font-extrabold">
                      {formatMonthYear(rel.publishedAt)}
                    </span>
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <NewsletterBand theme="green" authorLabel="Om Goen" />
      </main>
      <SiteFooter theme="green" />
    </div>
  );
}
