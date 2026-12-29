import type { MediaUsageType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { extractMediaIdsFromBlocks, slugify, type ContentBlock } from "./blocks";

export async function ensureUniqueArticleSlug(
  rawSlug: string,
  excludeArticleId?: string
): Promise<string> {
  const base = slugify(rawSlug) || `article-${Date.now()}`;
  let candidate = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.article.findFirst({
      where: {
        slug: candidate,
        ...(excludeArticleId ? { id: { not: excludeArticleId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

/**
 * Synchronizes media_usages for an article inside a Prisma transaction.
 * Ensures featured image, OG image, inline images, and gallery images are tracked
 * so Media Management knows every content reference before allowing deletion.
 */
export async function syncArticleMediaUsages(
  tx: Prisma.TransactionClient,
  params: {
    articleId: string;
    featuredMediaId?: string | null;
    ogMediaId?: string | null;
    blocks: ContentBlock[];
  }
): Promise<void> {
  await tx.mediaUsage.deleteMany({
    where: {
      contentId: params.articleId,
      contentType: "ARTICLE",
    },
  });

  const { inlineMediaIds, galleryMediaIds } = extractMediaIdsFromBlocks(params.blocks);

  const entries: Array<{ mediaId: string; usageType: MediaUsageType }> = [];

  if (params.featuredMediaId) {
    entries.push({ mediaId: params.featuredMediaId, usageType: "FEATURED_IMAGE" });
  }
  if (params.ogMediaId) {
    entries.push({ mediaId: params.ogMediaId, usageType: "OG_IMAGE" });
  }
  for (const mediaId of inlineMediaIds) {
    entries.push({ mediaId, usageType: "INLINE_IMAGE" });
  }
  for (const mediaId of galleryMediaIds) {
    entries.push({ mediaId, usageType: "GALLERY" });
  }

  if (entries.length === 0) return;

  // Verify referenced media IDs exist to maintain referential integrity
  const uniqueIds = Array.from(new Set(entries.map((e) => e.mediaId)));
  const existingMedia = await tx.mediaAsset.findMany({
    where: { id: { in: uniqueIds }, deletedAt: null },
    select: { id: true },
  });
  const validSet = new Set(existingMedia.map((m) => m.id));

  const validEntries = entries.filter((e) => validSet.has(e.mediaId));
  if (validEntries.length === 0) return;

  await tx.mediaUsage.createMany({
    data: validEntries.map((e) => ({
      mediaId: e.mediaId,
      contentId: params.articleId,
      contentType: "ARTICLE",
      usageType: e.usageType,
    })),
    skipDuplicates: true,
  });
}

export function buildArticleStructuredData(params: {
  title: string;
  description: string;
  slug: string;
  publishedAt?: Date | null;
  updatedAt: Date;
  authorName: string;
  imageUrl?: string | null;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Goenawan Ermadi";

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/articles/${params.slug}`,
    },
    ...(params.imageUrl ? { image: [`${siteUrl}${params.imageUrl}`] } : {}),
    datePublished: (params.publishedAt ?? params.updatedAt).toISOString(),
    dateModified: params.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: params.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
    },
  };
}
