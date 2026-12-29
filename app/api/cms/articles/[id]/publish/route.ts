import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";

const publishSchema = z.object({
  action: z.enum(["publish", "unpublish", "schedule", "archive"]),
  scheduledAt: z.string().datetime().optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("PUBLISH_ARTICLES");
    const { id } = await context.params;
    const body = await req.json();
    const parsed = publishSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const { action, scheduledAt } = parsed.data;
    let status = existing.status;
    let publishedAt = existing.publishedAt;
    let nextScheduledAt = existing.scheduledAt;

    if (action === "publish") {
      status = "PUBLISHED";
      publishedAt = existing.publishedAt ?? new Date();
      nextScheduledAt = null;
    } else if (action === "unpublish") {
      status = "DRAFT";
    } else if (action === "archive") {
      status = "ARCHIVED";
    } else if (action === "schedule") {
      if (!scheduledAt) {
        return NextResponse.json(
          { error: "scheduledAt is required for scheduling" },
          { status: 400 }
        );
      }
      status = "SCHEDULED";
      nextScheduledAt = new Date(scheduledAt);
    }

    const updated = await prisma.article.update({
      where: { id },
      data: { status, publishedAt, scheduledAt: nextScheduledAt },
    });

    return NextResponse.json({ article: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/cms/articles/[id]/publish]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
