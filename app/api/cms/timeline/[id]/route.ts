import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";

const updateSchema = z.object({
  year: z.string().min(1).max(32).optional(),
  label: z.string().min(1).max(160).optional(),
  description: z.string().max(3000).optional().nullable(),
  sortOrder: z.number().int().optional(),
  mediaId: z.string().optional().nullable(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("MANAGE_ARTICLES");
    const { id } = await context.params;
    const existing = await prisma.lifeTimeline.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      const item = await tx.lifeTimeline.update({
        where: { id },
        data: {
          year: d.year ?? existing.year,
          label: d.label ?? existing.label,
          description:
            d.description !== undefined ? d.description : existing.description,
          sortOrder: d.sortOrder !== undefined ? d.sortOrder : existing.sortOrder,
          mediaId: d.mediaId !== undefined ? d.mediaId : existing.mediaId,
        },
      });

      await tx.mediaUsage.deleteMany({
        where: { contentId: id, contentType: "TIMELINE" },
      });
      if (item.mediaId) {
        await tx.mediaUsage.createMany({
          data: [
            {
              mediaId: item.mediaId,
              contentId: id,
              contentType: "TIMELINE",
              usageType: "FEATURED_IMAGE",
            },
          ],
          skipDuplicates: true,
        });
      }
      return item;
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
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
        where: { contentId: id, contentType: "TIMELINE" },
      });
      await tx.lifeTimeline.delete({ where: { id } });
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
