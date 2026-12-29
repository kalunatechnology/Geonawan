import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";
import {
  buildMediaPublicUrls,
  getMediaUsageSummary,
  MediaServiceError,
  requestSafeDeleteMedia,
} from "@/lib/media/service";

const updateMediaSchema = z.object({
  altText: z.string().max(500).optional().nullable(),
  title: z.string().max(255).optional().nullable(),
  caption: z.string().max(2000).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  copyright: z.string().max(255).optional().nullable(),
  credit: z.string().max(255).optional().nullable(),
  archive: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("VIEW_MEDIA");
    const { id } = await context.params;

    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
      include: {
        variants: true,
        metadata: true,
        revisions: { orderBy: { version: "desc" } },
        processingJobs: { orderBy: { createdAt: "desc" }, take: 5 },
      },
    });

    if (!asset) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    const usageSummary = await getMediaUsageSummary(id);

    return NextResponse.json({
      media: {
        ...asset,
        urls: buildMediaPublicUrls(asset),
      },
      usageSummary,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[GET /api/media/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requirePermission("UPDATE_MEDIA_METADATA");
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateMediaSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    const { archive, ...metaFields } = parsed.data;

    if (typeof archive === "boolean") {
      await requirePermission("ARCHIVE_MEDIA");
      await prisma.mediaAsset.update({
        where: { id },
        data: { status: archive ? "ARCHIVED" : "READY" },
      });
    }

    const metadata = await prisma.mediaMetadata.upsert({
      where: { mediaId: id },
      update: metaFields,
      create: { mediaId: id, ...metaFields },
    });

    await prisma.mediaAuditLog.create({
      data: {
        mediaId: id,
        action: "MEDIA_METADATA_UPDATED",
        actorId: user.id,
        detailsJson: parsed.data,
      },
    });

    return NextResponse.json({ metadata });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[PATCH /api/media/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requirePermission("DELETE_MEDIA");
    const { id } = await context.params;
    const updated = await requestSafeDeleteMedia(id, user.id);
    return NextResponse.json({
      message: "Media marked as PENDING_DELETE with 30-day grace period",
      media: updated,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof MediaServiceError) {
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.statusCode }
      );
    }
    console.error("[DELETE /api/media/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
