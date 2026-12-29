import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";

const updateWorkSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  year: z.string().min(1).max(20).optional(),
  category: z.string().min(1).max(80).optional(),
  summary: z.string().max(3000).optional().nullable(),
  ratingLabel: z.string().max(120).optional().nullable(),
  externalUrl: z.string().max(500).optional().nullable(),
  isPrimary: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]).optional(),
  coverMediaId: z.string().optional().nullable(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("MANAGE_ARTICLES");
    const { id } = await context.params;
    const existing = await prisma.work.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Karya tidak ditemukan" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateWorkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      if (d.isPrimary) {
        await tx.work.updateMany({
          where: { isPrimary: true, id: { not: id } },
          data: { isPrimary: false },
        });
      }

      const work = await tx.work.update({
        where: { id },
        data: {
          title: d.title ?? existing.title,
          year: d.year ?? existing.year,
          category: d.category ?? existing.category,
          summary: d.summary !== undefined ? d.summary : existing.summary,
          ratingLabel:
            d.ratingLabel !== undefined ? d.ratingLabel : existing.ratingLabel,
          externalUrl:
            d.externalUrl !== undefined ? d.externalUrl : existing.externalUrl,
          isPrimary: d.isPrimary !== undefined ? d.isPrimary : existing.isPrimary,
          sortOrder: d.sortOrder !== undefined ? d.sortOrder : existing.sortOrder,
          status: d.status ?? existing.status,
          coverMediaId:
            d.coverMediaId !== undefined ? d.coverMediaId : existing.coverMediaId,
        },
      });

      await tx.mediaUsage.deleteMany({
        where: { contentId: id, contentType: "WORK" },
      });
      if (work.coverMediaId) {
        await tx.mediaUsage.createMany({
          data: [
            {
              mediaId: work.coverMediaId,
              contentId: id,
              contentType: "WORK",
              usageType: "COVER",
            },
          ],
          skipDuplicates: true,
        });
      }

      return work;
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[PATCH /api/cms/works/[id]]", err);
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
    await prisma.$transaction(async (tx) => {
      await tx.mediaUsage.deleteMany({
        where: { contentId: id, contentType: "WORK" },
      });
      await tx.work.delete({ where: { id } });
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[DELETE /api/cms/works/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
