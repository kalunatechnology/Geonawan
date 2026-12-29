import { NextRequest, NextResponse } from "next/server";
import type { MediaStatus, MediaVisibility, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  buildMediaPublicUrls,
  MediaServiceError,
  uploadMediaAsset,
} from "@/lib/media/service";

export async function GET(req: NextRequest) {
  try {
    await requirePermission("VIEW_MEDIA");

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const mimeGroup = searchParams.get("mimeGroup") || "";
    const statusParam = searchParams.get("status") as MediaStatus | null;
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 24)));

    const where: Prisma.MediaAssetWhereInput = {
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { originalName: { contains: search } },
        { metadata: { title: { contains: search } } },
        { metadata: { altText: { contains: search } } },
      ];
    }

    if (mimeGroup === "image") {
      where.mimeType = { startsWith: "image/" };
    } else if (mimeGroup === "document") {
      where.mimeType = "application/pdf";
    } else if (mimeGroup === "svg") {
      where.mimeType = "image/svg+xml";
    }

    if (statusParam) {
      where.status = statusParam;
    } else {
      where.status = { notIn: ["PENDING_DELETE", "QUARANTINED"] };
    }

    if (dateFrom || dateTo) {
      where.createdAt = {
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo) } : {}),
      };
    }

    const [total, items] = await Promise.all([
      prisma.mediaAsset.count({ where }),
      prisma.mediaAsset.findMany({
        where,
        include: {
          variants: true,
          metadata: true,
          _count: { select: { usages: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      items: items.map((item) => ({
        ...item,
        usageCount: item._count.usages,
        urls: buildMediaPublicUrls(item),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[GET /api/media]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requirePermission("UPLOAD_MEDIA");

    const rl = checkRateLimit({
      key: `media:upload:${user.id}`,
      maxRequests: 40,
      windowMs: 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Upload rate limit exceeded. Please wait a moment." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);
    const singleFile = formData.get("file");
    if (singleFile instanceof File) {
      files.push(singleFile);
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const visibilityRaw = formData.get("visibility");
    const visibility: MediaVisibility | undefined =
      visibilityRaw === "PRIVATE" || visibilityRaw === "PUBLIC"
        ? visibilityRaw
        : undefined;
    const altText = formData.get("altText")?.toString();
    const title = formData.get("title")?.toString();

    const results = [];
    const errors = [];

    for (const file of files) {
      try {
        const arrayBuf = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);
        const uploaded = await uploadMediaAsset({
          buffer,
          originalName: file.name,
          userId: user.id,
          visibility,
          altText,
          title,
        });
        results.push({
          ...uploaded.asset,
          deduplicated: uploaded.deduplicated,
          urls: uploaded.asset ? buildMediaPublicUrls(uploaded.asset) : null,
        });
      } catch (err) {
        if (err instanceof MediaServiceError) {
          errors.push({ fileName: file.name, error: err.message, status: err.statusCode });
        } else {
          errors.push({ fileName: file.name, error: "Upload failed", status: 500 });
        }
      }
    }

    if (results.length === 0 && errors.length > 0) {
      return NextResponse.json(
        { error: errors[0].error, errors },
        { status: errors[0].status }
      );
    }

    return NextResponse.json({ uploaded: results, errors }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/media]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
