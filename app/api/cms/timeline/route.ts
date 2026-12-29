import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { buildMediaPublicUrls } from "@/lib/media/service";

const timelineSchema = z.object({
  year: z.string().min(1).max(32),
  label: z.string().min(1).max(160),
  description: z.string().max(3000).optional().nullable(),
  sortOrder: z.number().int().default(0),
  mediaId: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const items = await prisma.lifeTimeline.findMany({
      include: { media: { include: { variants: true, metadata: true } } },
      orderBy: [{ sortOrder: "asc" }, { year: "asc" }],
    });
    return NextResponse.json({
      items: items.map((t) => ({
        ...t,
        mediaUrls: t.media ? buildMediaPublicUrls(t.media) : null,
      })),
    });
  } catch (err) {
    console.error("[GET /api/cms/timeline]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission("MANAGE_ARTICLES");
    const body = await req.json();
    const parsed = timelineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.$transaction(async (tx) => {
      const item = await tx.lifeTimeline.create({
        data: {
          year: d.year,
          label: d.label,
          description: d.description ?? null,
          sortOrder: d.sortOrder,
          mediaId: d.mediaId || null,
        },
      });
      if (d.mediaId) {
        await tx.mediaUsage.createMany({
          data: [
            {
              mediaId: d.mediaId,
              contentId: item.id,
              contentType: "TIMELINE",
              usageType: "FEATURED_IMAGE",
            },
          ],
          skipDuplicates: true,
        });
      }
      return item;
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/cms/timeline]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
