import { NextRequest, NextResponse } from "next/server";
import type { ArticleStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, getCurrentUser, hasPermission, requirePermission } from "@/lib/auth/session";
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

const createArticleSchema = z.object({
  title: z.string().min(1).max(255),
  slug: z.string().optional(),
  excerpt: z.string().max(2000).optional().nullable(),
  contentJson: contentBlocksArraySchema.default([]),
  footnotesJson: z.array(footnoteItemSchema).optional().nullable(),
  kind: z.enum(["ARTICLE", "BLOG"]).default("ARTICLE"),
  isPopular: z.boolean().default(false),
  readingTime: z.number().int().min(1).max(120).default(5),
  departmentId: z.string().optional().nullable(),
  changeNote: z.string().max(255).optional().nullable(),
  status: z
    .enum(["DRAFT", "IN_REVIEW", "SCHEDULED", "PUBLISHED", "ARCHIVED"])
    .default("DRAFT"),
  scheduledAt: z.string().datetime().optional().nullable(),
  featuredMediaId: z.string().optional().nullable(),
  ogMediaId: z.string().optional().nullable(),
  categoryIds: z.array(z.string()).default([]),
  tagIds: z.array(z.string()).default([]),
  metaTitle: z.string().max(255).optional().nullable(),
  metaDescription: z.string().max(1000).optional().nullable(),
  canonicalUrl: z.string().max(500).optional().nullable(),
  ogTitle: z.string().max(255).optional().nullable(),
  ogDescription: z.string().max(1000).optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const statusParam = searchParams.get("status") as ArticleStatus | null;
    const kindParam = searchParams.get("kind");
    const categorySlug = searchParams.get("category") || "";
    const tagSlug = searchParams.get("tag") || "";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

    const where: Prisma.ArticleWhereInput = {};

    // Public visitors can only list PUBLISHED articles
    if (!user) {
      where.status = "PUBLISHED";
    } else if (statusParam) {
      where.status = statusParam;
    }

    if (kindParam === "ARTICLE" || kindParam === "BLOG") {
      where.kind = kindParam;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { excerpt: { contains: search } },
        { contentText: { contains: search } },
      ];
    }

    if (categorySlug) {
      where.categories = { some: { category: { slug: categorySlug } } };
    }

    if (tagSlug) {
      where.tags = { some: { tag: { slug: tagSlug } } };
    }

    const [total, articles] = await Promise.all([
      prisma.article.count({ where }),
      prisma.article.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, email: true } },
          featuredMedia: { include: { variants: true, metadata: true } },
          categories: { include: { category: true } },
          tags: { include: { tag: true } },
        },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      items: articles.map((a) => ({
        ...a,
        featuredMediaUrls: a.featuredMedia ? buildMediaPublicUrls(a.featuredMedia) : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("[GET /api/cms/articles]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requirePermission("MANAGE_ARTICLES");
    const body = await req.json();
    const parsed = createArticleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (
      (data.status === "PUBLISHED" || data.status === "SCHEDULED") &&
      !hasPermission(user.role, "PUBLISH_ARTICLES")
    ) {
      return NextResponse.json(
        { error: "Forbidden: only Editors or Admins can publish articles" },
        { status: 403 }
      );
    }

    const slug = await ensureUniqueArticleSlug(data.slug || data.title);
    const contentText = extractPlainTextFromBlocks(data.contentJson);
    const publishedAt = data.status === "PUBLISHED" ? new Date() : null;
    const scheduledAt =
      data.status === "SCHEDULED" && data.scheduledAt
        ? new Date(data.scheduledAt)
        : null;

    const structuredDataJson = buildArticleStructuredData({
      title: data.metaTitle || data.title,
      description: data.metaDescription || data.excerpt || "",
      slug,
      publishedAt,
      updatedAt: new Date(),
      authorName: user.name,
    });

    const created = await prisma.$transaction(async (tx) => {
      const article = await tx.article.create({
        data: {
          title: data.title,
          slug,
          excerpt: data.excerpt ?? null,
          contentJson: data.contentJson,
          contentText,
          footnotesJson: data.footnotesJson ?? undefined,
          kind: data.kind,
          isPopular: data.isPopular,
          readingTime: data.readingTime,
          status: data.status,
          publishedAt,
          scheduledAt,
          authorId: user.id,
          departmentId: data.departmentId || null,
          featuredMediaId: data.featuredMediaId || null,
          ogMediaId: data.ogMediaId || null,
          metaTitle: data.metaTitle || null,
          metaDescription: data.metaDescription || null,
          canonicalUrl: data.canonicalUrl || null,
          ogTitle: data.ogTitle || null,
          ogDescription: data.ogDescription || null,
          structuredDataJson,
          categories: {
            create: data.categoryIds.map((categoryId) => ({ categoryId })),
          },
          tags: {
            create: data.tagIds.map((tagId) => ({ tagId })),
          },
        },
      });

      await syncArticleMediaUsages(tx, {
        articleId: article.id,
        featuredMediaId: data.featuredMediaId,
        ogMediaId: data.ogMediaId,
        blocks: data.contentJson,
      });

      await tx.articleRevision.create({
        data: {
          articleId: article.id,
          version: 1,
          title: article.title,
          excerpt: article.excerpt,
          contentJson: data.contentJson,
          status: article.status,
          changeNote: data.changeNote || "Versi awal dibuat",
          changedById: user.id,
        },
      });

      return article;
    });

    return NextResponse.json({ article: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/cms/articles]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
