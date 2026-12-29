import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { slugify } from "@/lib/cms/blocks";
import { buildMediaPublicUrls } from "@/lib/media/service";

const workSchema = z.object({
  title: z.string().min(1).max(255),
  slug: z.string().optional(),
  year: z.string().min(1).max(20).default("2020"),
  category: z.string().min(1).max(80).default("BUKU"),
  summary: z.string().max(3000).optional().nullable(),
  ratingLabel: z.string().max(120).optional().nullable(),
  externalUrl: z.string().max(500).optional().nullable(),
  isPrimary: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  coverMediaId: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const items = await prisma.work.findMany({
      include: {
        coverMedia: { include: { variants: true, metadata: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      items: items.map((w) => ({
        ...w,
        coverMediaUrls: w.coverMedia ? buildMediaPublicUrls(w.coverMedia) : null,
      })),
    });
  } catch (err) {
    console.error("[GET /api/cms/works]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission("MANAGE_ARTICLES");
    const body = await req.json();
    const parsed = workSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.title) || `karya-${Date.now()}`;
    let candidate = baseSlug;
    let i = 1;
    while (await prisma.work.findUnique({ where: { slug: candidate } })) {
      candidate = `${baseSlug}-${++i}`;
    }

    const created = await prisma.$transaction(async (tx) => {
      if (d.isPrimary) {
        await tx.work.updateMany({ where: { isPrimary: true }, data: { isPrimary: false } });
      }
      const work = await tx.work.create({
        data: {
          title: d.title,
          slug: candidate,
          year: d.year,
          category: d.category,
          summary: d.summary ?? null,
          ratingLabel: d.ratingLabel ?? "4.8 di Google Books",
          externalUrl: d.externalUrl ?? null,
          isPrimary: d.isPrimary,
          sortOrder: d.sortOrder,
          status: d.status,
          coverMediaId: d.coverMediaId || null,
        },
      });

      if (d.coverMediaId) {
        await tx.mediaUsage.createMany({
          data: [
            {
              mediaId: d.coverMediaId,
              contentId: work.id,
              contentType: "WORK",
              usageType: "COVER",
            },
          ],
          skipDuplicates: true,
        });
      }
      return work;
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/cms/works]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
