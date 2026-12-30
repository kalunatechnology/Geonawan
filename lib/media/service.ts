import crypto from "crypto";
import path from "path";
import { ulid } from "ulid";
import type { MediaVisibility, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getMediaStorageService } from "@/lib/storage";
import { enqueueMediaProcessingJob } from "@/lib/queue/media-queue";
import {
  detectMimeFromMagicBytes,
  MAX_UPLOAD_BYTES,
  sanitizeSvgBuffer,
  validateExtension,
} from "./security";

export class MediaServiceError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(message: string, statusCode = 400, details?: unknown) {
    super(message);
    this.name = "MediaServiceError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export interface UploadMediaInput {
  buffer: Buffer;
  originalName: string;
  userId: string;
  visibility?: MediaVisibility;
  altText?: string;
  title?: string;
}

export async function uploadMediaAsset(input: UploadMediaInput) {
  const storage = getMediaStorageService();

  if (input.buffer.byteLength === 0) {
    throw new MediaServiceError("Uploaded file is empty", 400);
  }
  if (input.buffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new MediaServiceError(
      `File exceeds maximum allowed size (${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB)`,
      413
    );
  }

  if (!validateExtension(input.originalName)) {
    throw new MediaServiceError("Unsupported file extension", 415);
  }

  const detected = detectMimeFromMagicBytes(input.buffer, input.originalName);
  if (!detected) {
    await storage.saveQuarantine({
      filename: input.originalName,
      buffer: input.buffer,
    });
    throw new MediaServiceError(
      "File content does not match any allowed MIME signature (quarantined)",
      415
    );
  }

  let finalBuffer = input.buffer;

  if (detected.isSvg) {
    const sanitized = sanitizeSvgBuffer(input.buffer);
    if (!sanitized.safe) {
      await storage.saveQuarantine({
        filename: input.originalName,
        buffer: input.buffer,
      });
      throw new MediaServiceError(
        `Unsafe SVG rejected and quarantined: ${sanitized.reason}`,
        422
      );
    }
    finalBuffer = sanitized.sanitized;
  }

  const checksumSha256 = crypto.createHash("sha256").update(finalBuffer).digest("hex");

  // Deduplication: reuse existing active media with identical SHA-256 checksum
  const existing = await prisma.mediaAsset.findFirst({
    where: {
      checksumSha256,
      status: { in: ["READY", "PROCESSING"] },
      deletedAt: null,
    },
    include: {
      variants: true,
      metadata: true,
    },
  });

  if (existing) {
    await prisma.mediaAuditLog.create({
      data: {
        mediaId: existing.id,
        action: "MEDIA_UPLOAD_DEDUPLICATED",
        actorId: input.userId,
        detailsJson: { originalName: input.originalName, checksumSha256 },
      },
    });
    return { asset: existing, deduplicated: true };
  }

  const mediaId = ulid();
  const visibility: MediaVisibility =
    input.visibility ?? (detected.isDocument ? "PRIVATE" : "PUBLIC");

  // Save to temp first, then persist to original/document storage, then clean temp
  const tempFile = await storage.saveTemp({
    filename: `${mediaId}.${detected.extension}`,
    buffer: finalBuffer,
  });

  let storageKey: string;
  try {
    if (visibility === "PRIVATE" && detected.isDocument) {
      const saved = await storage.savePrivateDocument({
        mediaId,
        extension: detected.extension,
        buffer: finalBuffer,
      });
      storageKey = saved.storageKey;
    } else {
      const saved = await storage.saveOriginal({
        mediaId,
        extension: detected.extension,
        buffer: finalBuffer,
      });
      storageKey = saved.storageKey;
    }
  } finally {
    await storage.deleteFile(tempFile.storageKey).catch(() => false);
  }

  const baseTitle =
    input.title?.trim() ||
    path.basename(input.originalName, path.extname(input.originalName));

  const created = await prisma.$transaction(async (tx) => {
    const asset = await tx.mediaAsset.create({
      data: {
        id: mediaId,
        originalName: input.originalName,
        storageKey,
        mimeType: detected.mimeType,
        fileSize: finalBuffer.byteLength,
        checksumSha256,
        visibility,
        status: "PROCESSING",
        version: 1,
        createdById: input.userId,
      },
    });

    await tx.mediaMetadata.create({
      data: {
        mediaId,
        title: baseTitle,
        altText: input.altText?.trim() || baseTitle,
      },
    });

    const job = await tx.mediaProcessingJob.create({
      data: {
        mediaId,
        jobType: "OPTIMIZE_IMAGE",
        status: "QUEUED",
      },
    });

    await tx.mediaAuditLog.create({
      data: {
        mediaId,
        action: "MEDIA_UPLOADED",
        actorId: input.userId,
        detailsJson: {
          originalName: input.originalName,
          mimeType: detected.mimeType,
          fileSize: finalBuffer.byteLength,
          visibility,
        },
      },
    });

    return { asset, job };
  });

  const queued = await enqueueMediaProcessingJob({
    mediaId,
    jobId: created.job.id,
    jobType: "OPTIMIZE_IMAGE",
  });

  await prisma.mediaProcessingJob.update({
    where: { id: created.job.id },
    data: { queueJobId: queued.queueJobId },
  });

  const fullAsset = await prisma.mediaAsset.findUnique({
    where: { id: mediaId },
    include: { variants: true, metadata: true },
  });

  return { asset: fullAsset, deduplicated: false, queueMode: queued.mode };
}

export async function replaceMediaAsset(params: {
  mediaId: string;
  buffer: Buffer;
  originalName: string;
  userId: string;
}) {
  const storage = getMediaStorageService();
  const asset = await prisma.mediaAsset.findUnique({
    where: { id: params.mediaId },
  });

  if (!asset) {
    throw new MediaServiceError("Media not found", 404);
  }

  if (!validateExtension(params.originalName)) {
    throw new MediaServiceError("Unsupported file extension", 415);
  }

  const detected = detectMimeFromMagicBytes(params.buffer, params.originalName);
  if (!detected) {
    throw new MediaServiceError("Invalid file signature", 415);
  }

  let finalBuffer = params.buffer;
  if (detected.isSvg) {
    const sanitized = sanitizeSvgBuffer(params.buffer);
    if (!sanitized.safe) {
      throw new MediaServiceError(`Unsafe SVG: ${sanitized.reason}`, 422);
    }
    finalBuffer = sanitized.sanitized;
  }

  const checksumSha256 = crypto.createHash("sha256").update(finalBuffer).digest("hex");
  const nextVersion = asset.version + 1;
  const newRevId = `${asset.id}_v${nextVersion}`;

  const saved =
    asset.visibility === "PRIVATE" && detected.isDocument
      ? await storage.savePrivateDocument({
          mediaId: newRevId,
          extension: detected.extension,
          buffer: finalBuffer,
          date: asset.createdAt,
        })
      : await storage.saveOriginal({
          mediaId: newRevId,
          extension: detected.extension,
          buffer: finalBuffer,
          date: asset.createdAt,
        });

  const job = await prisma.$transaction(async (tx) => {
    await tx.mediaRevision.create({
      data: {
        mediaId: asset.id,
        version: nextVersion,
        previousStorageKey: asset.storageKey,
        newStorageKey: saved.storageKey,
        checksumSha256,
        changedById: params.userId,
      },
    });

    await tx.mediaAsset.update({
      where: { id: asset.id },
      data: {
        originalName: params.originalName,
        storageKey: saved.storageKey,
        mimeType: detected.mimeType,
        fileSize: finalBuffer.byteLength,
        checksumSha256,
        version: nextVersion,
        status: "PROCESSING",
      },
    });

    const createdJob = await tx.mediaProcessingJob.create({
      data: {
        mediaId: asset.id,
        jobType: "REPROCESS_VARIANTS",
        status: "QUEUED",
      },
    });

    await tx.mediaAuditLog.create({
      data: {
        mediaId: asset.id,
        action: "MEDIA_REPLACED",
        actorId: params.userId,
        detailsJson: {
          version: nextVersion,
          previousStorageKey: asset.storageKey,
          newStorageKey: saved.storageKey,
        },
      },
    });

    return createdJob;
  });

  await enqueueMediaProcessingJob({
    mediaId: asset.id,
    jobId: job.id,
    jobType: "REPROCESS_VARIANTS",
  });

  return prisma.mediaAsset.findUnique({
    where: { id: asset.id },
    include: { variants: true, metadata: true, revisions: true },
  });
}

export async function getMediaUsageSummary(mediaId: string) {
  const usages = await prisma.mediaUsage.findMany({
    where: { mediaId },
  });

  const articleIds = usages
    .filter((u) => u.contentType === "ARTICLE")
    .map((u) => u.contentId);

  const articles = articleIds.length
    ? await prisma.article.findMany({
        where: { id: { in: articleIds } },
        select: { id: true, title: true, slug: true, status: true },
      })
    : [];

  return {
    totalUsages: usages.length,
    usages,
    articles,
  };
}

export async function requestSafeDeleteMedia(mediaId: string, userId: string) {
  const asset = await prisma.mediaAsset.findUnique({
    where: { id: mediaId },
  });
  if (!asset) {
    throw new MediaServiceError("Media not found", 404);
  }

  const usageSummary = await getMediaUsageSummary(mediaId);
  if (usageSummary.totalUsages > 0) {
    throw new MediaServiceError(
      "Cannot delete media while it is still referenced by active content",
      409,
      usageSummary
    );
  }

  const graceDays = Number(process.env.MEDIA_DELETE_GRACE_DAYS || 30);
  const deleteAfterAt = new Date(Date.now() + graceDays * 24 * 60 * 60 * 1000);

  const updated = await prisma.mediaAsset.update({
    where: { id: mediaId },
    data: {
      status: "PENDING_DELETE",
      deleteAfterAt,
    },
  });

  await prisma.mediaAuditLog.create({
    data: {
      mediaId,
      action: "MEDIA_MARKED_PENDING_DELETE",
      actorId: userId,
      detailsJson: { graceDays, deleteAfterAt: deleteAfterAt.toISOString() },
    },
  });

  return updated;
}

export async function restoreMediaAsset(mediaId: string, userId: string) {
  const asset = await prisma.mediaAsset.findUnique({
    where: { id: mediaId },
    include: { variants: true },
  });
  if (!asset) {
    throw new MediaServiceError("Media not found", 404);
  }

  const updated = await prisma.mediaAsset.update({
    where: { id: mediaId },
    data: {
      status: "READY",
      deleteAfterAt: null,
      deletedAt: null,
    },
  });

  await prisma.mediaAuditLog.create({
    data: {
      mediaId,
      action: "MEDIA_RESTORED",
      actorId: userId,
    },
  });

  return updated;
}

export function buildMediaPublicUrls(asset: {
  id: string;
  version: number;
  visibility: MediaVisibility;
  mimeType: string;
  variants: Array<{ variantName: string; format: string; width: number; height: number }>;
}) {
  if (asset.id.startsWith("seed_editorial_")) {
    const num = asset.id.replace("seed_editorial_", "");
    const staticUrl = `/images/editorial/editorial-${num}.webp`;
    return {
      original: staticUrl,
      variants: {
        thumbnail: staticUrl,
        small: staticUrl,
        medium: staticUrl,
        large: staticUrl,
      } as Record<string, string>,
    };
  }

  const storage = getMediaStorageService();

  if (asset.visibility === "PRIVATE") {
    return {
      original: `/api/media/${asset.id}/file`,
      variants: {} as Record<string, string>,
    };
  }

  const variants: Record<string, string> = {};
  for (const v of asset.variants) {
    variants[v.variantName.toLowerCase()] = storage.getPublicUrl({
      mediaId: asset.id,
      version: asset.version,
      variantName: v.variantName,
      format: v.format,
    });
  }

  return {
    original: `/api/media/${asset.id}/file`,
    variants,
  };
}

export type MediaListFilter = {
  search?: string;
  mimeGroup?: "image" | "document" | "svg";
  status?: Prisma.EnumMediaStatusFilter;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
};
