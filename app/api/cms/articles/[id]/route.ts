import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getCurrentUser,
  hasPermission,
  requirePermission,
} from "@/lib/auth/session";
import {
  contentBlocksArraySchema,
  extractPlainTextFromBlocks,
} from "@/lib/cms/blocks";
import {
  buildArticleStructuredData,
  ensureUniqueArticleSlug,
  syncArticleMediaUsages,
} from "@/lib/cms/article-service";
import { buildMediaPublicUrls } from "@/lib/media/service";

const footnoteItemSchema = z.object({
  text: z.string().min(1).max(1000),
  source: z.string().max(300).optional().default(""),
});

const updateArticleSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  slug: z.string().optional(),
  excerpt: z.string().max(2000).optional().nullable(),
  contentJson: contentBlocksArraySchema.optional(),
  footnotesJson: z.array(footnoteItemSchema).optional().nullable(),
  kind: z.enum(["ARTICLE", "BLOG"]).optional(),
  isPopular: z.boolean().optional(),
  readingTime: z.number().int().min(1).max(120).optional(),
  departmentId: z.string().optional().nullable(),
  changeNote: z.string().max(255).optional().nullable(),
  status: z
    .enum(["DRAFT", "IN_REVIEW", "SCHEDULED", "PUBLISHED", "ARCHIVED"])
    .optional(),
  scheduledAt: z.string().datetime().optional().nullable(),
  featuredMediaId: z.string().optional().nullable(),
  ogMediaId: z.string().optional().nullable(),
  categoryIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
  metaTitle: z.string().max(255).optional().nullable(),
  metaDescription: z.string().max(1000).optional().nullable(),
  canonicalUrl: z.string().max(500).optional().nullable(),
  ogTitle: z.string().max(255).optional().nullable(),
  ogDescription: z.string().max(1000).optional().nullable(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await context.params;

    const article = await prisma.article.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        author: { select: { id: true, name: true, email: true } },
        featuredMedia: { include: { variants: true, metadata: true } },
        ogMedia: { include: { variants: true, metadata: true } },
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    if (article.status !== "PUBLISHED" && !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      article: {
        ...article,
        featuredMediaUrls: article.featuredMedia
          ? buildMediaPublicUrls(article.featuredMedia)
          : null,
        ogMediaUrls: article.ogMedia ? buildMediaPublicUrls(article.ogMedia) : null,
      },
    });
  } catch (err) {
    console.error("[GET /api/cms/articles/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requirePermission("MANAGE_ARTICLES");
    const { id } = await context.params;

    const existing = await prisma.article.findUnique({
      where: { id },
      include: { author: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (
      data.status &&
      (data.status === "PUBLISHED" || data.status === "SCHEDULED") &&
      !hasPermission(user.role, "PUBLISH_ARTICLES")
    ) {
      return NextResponse.json(
        { error: "Forbidden: insufficient permissions to publish" },
        { status: 403 }
      );
    }

    const nextSlug = data.slug
      ? await ensureUniqueArticleSlug(data.slug, id)
      : existing.slug;
    const nextBlocks = data.contentJson ?? (existing.contentJson as z.infer<typeof contentBlocksArraySchema>);
    const nextContentText = extractPlainTextFromBlocks(nextBlocks);
    const nextStatus = data.status ?? existing.status;
    const nextPublishedAt =
      nextStatus === "PUBLISHED" && !existing.publishedAt
        ? new Date()
        : existing.publishedAt;

    const structuredDataJson = buildArticleStructuredData({
      title: data.metaTitle ?? data.title ?? existing.metaTitle ?? existing.title,
      description:
        data.metaDescription ??
        data.excerpt ??
        existing.metaDescription ??
        existing.excerpt ??
        "",
      slug: nextSlug,
      publishedAt: nextPublishedAt,
      updatedAt: new Date(),
      authorName: existing.author.name,
    });

    const updated = await prisma.$transaction(async (tx) => {
      if (data.categoryIds) {
        await tx.articleCategory.deleteMany({ where: { articleId: id } });
      }
      if (data.tagIds) {
        await tx.articleTag.deleteMany({ where: { articleId: id } });
      }

      const article = await tx.article.update({
        where: { id },
        data: {
          title: data.title ?? existing.title,
          slug: nextSlug,
          excerpt: data.excerpt !== undefined ? data.excerpt : existing.excerpt,
          contentJson: nextBlocks,
          contentText: nextContentText,
          footnotesJson:
            data.footnotesJson !== undefined
              ? (data.footnotesJson ?? undefined)
              : (existing.footnotesJson ?? undefined),
          kind: data.kind ?? existing.kind,
          isPopular:
            data.isPopular !== undefined ? data.isPopular : existing.isPopular,
          readingTime:
            data.readingTime !== undefined
              ? data.readingTime
              : existing.readingTime,
          status: nextStatus,
          departmentId:
            data.departmentId !== undefined
              ? data.departmentId
              : existing.departmentId,
          reviewerId:
            nextStatus === "PUBLISHED" ? user.id : existing.reviewerId,
          publishedAt: nextPublishedAt,
          scheduledAt:
            data.scheduledAt !== undefined
              ? data.scheduledAt
                ? new Date(data.scheduledAt)
                : null
              : existing.scheduledAt,
          featuredMediaId:
            data.featuredMediaId !== undefined
              ? data.featuredMediaId
              : existing.featuredMediaId,
          ogMediaId:
            data.ogMediaId !== undefined ? data.ogMediaId : existing.ogMediaId,
          metaTitle:
            data.metaTitle !== undefined ? data.metaTitle : existing.metaTitle,
          metaDescription:
            data.metaDescription !== undefined
              ? data.metaDescription
              : existing.metaDescription,
          canonicalUrl:
            data.canonicalUrl !== undefined
              ? data.canonicalUrl
              : existing.canonicalUrl,
          ogTitle: data.ogTitle !== undefined ? data.ogTitle : existing.ogTitle,
          ogDescription:
            data.ogDescription !== undefined
              ? data.ogDescription
              : existing.ogDescription,
          structuredDataJson,
          ...(data.categoryIds
            ? {
                categories: {
                  create: data.categoryIds.map((categoryId) => ({ categoryId })),
                },
              }
            : {}),
          ...(data.tagIds
            ? {
                tags: {
                  create: data.tagIds.map((tagId) => ({ tagId })),
                },
              }
            : {}),
        },
      });

      await syncArticleMediaUsages(tx, {
        articleId: id,
        featuredMediaId: article.featuredMediaId,
        ogMediaId: article.ogMediaId,
        blocks: nextBlocks,
      });

      const lastRev = await tx.articleRevision.findFirst({
        where: { articleId: id },
        orderBy: { version: "desc" },
        select: { version: true },
      });

      await tx.articleRevision.create({
        data: {
          articleId: id,
          version: (lastRev?.version ?? 0) + 1,
          title: article.title,
          excerpt: article.excerpt,
          contentJson: nextBlocks,
          status: article.status,
          changeNote: data.changeNote || `Diperbarui (${article.status})`,
          changedById: user.id,
        },
      });

      return article;
    });

    return NextResponse.json({ article: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[PATCH /api/cms/articles/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("MANAGE_ARTICLES");
    const { id } = await context.params;

    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Deleting an article removes its media_usages references WITHOUT deleting physical media files.
    await prisma.$transaction(async (tx) => {
      await tx.mediaUsage.deleteMany({
        where: { contentId: id, contentType: "ARTICLE" },
      });
      await tx.article.delete({ where: { id } });
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[DELETE /api/cms/articles/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
