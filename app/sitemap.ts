import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { BRAND, SITE_URL } from "@/lib/seo/brand";
import { SITE_NAVIGATION_ITEMS } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const homeEntry: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
      images: [
        BRAND.heroImage,
        `${SITE_URL}/images/design/article-page-image1_7_1855-ada58b.webp`,
      ],
    },
  ];

  // 6-Pack Halaman Pilar
  const pillarEntries: MetadataRoute.Sitemap = SITE_NAVIGATION_ITEMS.map(
    (item) => ({
      url: `${SITE_URL}${item.href}`,
      lastModified: now,
      changeFrequency:
        item.href === "/articles" || item.href === "/newsletter"
          ? "daily"
          : "weekly",
      priority:
        item.href === "/about" ||
        item.href === "/karya" ||
        item.href === "/articles"
          ? 0.9
          : 0.8,
      images: [
        item.href === "/articles"
          ? BRAND.articleFallbackImage
          : `${SITE_URL}/images/design/article-page-image1_7_1855-ada58b.webp`,
      ],
    })
  );

  // Halaman dinamis Artikel & Blog (beserta Image Sitemap WebP)
  const articles = await prisma.article
    .findMany({
      where: { status: "PUBLISHED" },
      select: {
        slug: true,
        updatedAt: true,
        featuredMedia: { select: { id: true, version: true } },
      },
      orderBy: { publishedAt: "desc" },
    })
    .catch(() => []);

  const articleEntries: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${SITE_URL}/articles/${a.slug}`,
    lastModified: a.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
    images: a.featuredMedia
      ? [
          `${SITE_URL}/media/${a.featuredMedia.id}/v${a.featuredMedia.version}/large.webp`,
        ]
      : [BRAND.articleFallbackImage],
  }));

  return [...homeEntry, ...pillarEntries, ...articleEntries];
}
