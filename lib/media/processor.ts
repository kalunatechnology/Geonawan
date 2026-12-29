import sharp from "sharp";
import { prisma } from "@/lib/prisma";
import { getMediaStorageService } from "@/lib/storage";
import { MAX_IMAGE_HEIGHT, MAX_IMAGE_WIDTH } from "./security";
import { RASTER_MIME_TYPES, WEBP_VARIANT_PRESETS } from "./presets";

export interface ProcessMediaResult {
  mediaId: string;
  status: "READY" | "FAILED";
  variantsGenerated: number;
  error?: string;
}

/**
 * Idempotently processes a MediaAsset:
 * - Extracts dimensions for images
 * - Converts raster images into WebP derivatives according to presets
 * - Updates MediaVariant and MediaAsset status to READY
 */
export async function processMediaAsset(
  mediaId: string,
  jobId?: string
): Promise<ProcessMediaResult> {
  const storage = getMediaStorageService();

  if (jobId) {
    await prisma.mediaProcessingJob.updateMany({
      where: { id: jobId },
      data: {
        status: "PROCESSING",
        startedAt: new Date(),
        attempts: { increment: 1 },
      },
    });
  }

  try {
    const asset = await prisma.mediaAsset.findUnique({
      where: { id: mediaId },
    });

    if (!asset) {
      throw new Error(`MediaAsset ${mediaId} not found`);
    }

    const exists = await storage.exists(asset.storageKey);
    if (!exists) {
      throw new Error(`Original file missing in storage: ${asset.storageKey}`);
    }

    const originalBuffer = await storage.readFile(asset.storageKey);

    // Non-raster files (SVG, PDF) do not produce WebP raster derivatives
    if (!RASTER_MIME_TYPES.has(asset.mimeType)) {
      await prisma.mediaAsset.update({
        where: { id: mediaId },
        data: { status: "READY" },
      });

      if (jobId) {
        await prisma.mediaProcessingJob.updateMany({
          where: { id: jobId },
          data: { status: "COMPLETED", completedAt: new Date(), errorMessage: null },
        });
      }

      return { mediaId, status: "READY", variantsGenerated: 0 };
    }

    const image = sharp(originalBuffer, { failOn: "error" });
    const meta = await image.metadata();
    const origWidth = meta.width ?? 0;
    const origHeight = meta.height ?? 0;

    if (origWidth <= 0 || origHeight <= 0) {
      throw new Error("Unable to read valid image dimensions");
    }

    if (origWidth > MAX_IMAGE_WIDTH || origHeight > MAX_IMAGE_HEIGHT) {
      throw new Error(
        `Image dimensions ${origWidth}x${origHeight} exceed limit ${MAX_IMAGE_WIDTH}x${MAX_IMAGE_HEIGHT}`
      );
    }

    let variantsGenerated = 0;

    for (const preset of WEBP_VARIANT_PRESETS) {
      if (preset.minSourceWidth && origWidth < preset.minSourceWidth) {
        continue;
      }

      const targetWidth = Math.min(origWidth, preset.maxWidth);
      const webpBuffer = await sharp(originalBuffer)
        .rotate() // Respect EXIF orientation
        .resize({
          width: targetWidth,
          withoutEnlargement: true,
        })
        .webp({
          quality: preset.quality,
          effort: 4,
          alphaQuality: 90,
        })
        .toBuffer();

      const outMeta = await sharp(webpBuffer).metadata();
      const outWidth = outMeta.width ?? targetWidth;
      const outHeight = outMeta.height ?? Math.round((origHeight * outWidth) / origWidth);

      const saved = await storage.saveDerivative({
        mediaId: asset.id,
        version: asset.version,
        variantName: preset.name,
        format: "webp",
        buffer: webpBuffer,
        date: asset.createdAt,
      });

      await prisma.mediaVariant.upsert({
        where: {
          mediaId_variantName_format: {
            mediaId: asset.id,
            variantName: preset.name,
            format: "webp",
          },
        },
        update: {
          storageKey: saved.storageKey,
          width: outWidth,
          height: outHeight,
          fileSize: saved.size,
          status: "READY",
        },
        create: {
          mediaId: asset.id,
          variantName: preset.name,
          format: "webp",
          storageKey: saved.storageKey,
          width: outWidth,
          height: outHeight,
          fileSize: saved.size,
          status: "READY",
        },
      });

      variantsGenerated += 1;
    }

    await prisma.mediaAsset.update({
      where: { id: mediaId },
      data: {
        width: origWidth,
        height: origHeight,
        status: "READY",
      },
    });

    if (jobId) {
      await prisma.mediaProcessingJob.updateMany({
        where: { id: jobId },
        data: { status: "COMPLETED", completedAt: new Date(), errorMessage: null },
      });
    }

    await prisma.mediaAuditLog.create({
      data: {
        mediaId: asset.id,
        action: "MEDIA_PROCESSED_WEBP",
        detailsJson: {
          version: asset.version,
          origWidth,
          origHeight,
          variantsGenerated,
        },
      },
    });

    return { mediaId, status: "READY", variantsGenerated };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown processing error";

    await prisma.mediaAsset.updateMany({
      where: { id: mediaId },
      data: { status: "FAILED" },
    });

    if (jobId) {
      await prisma.mediaProcessingJob.updateMany({
        where: { id: jobId },
        data: {
          status: "FAILED",
          completedAt: new Date(),
          errorMessage: message,
        },
      });
    }

    return { mediaId, status: "FAILED", variantsGenerated: 0, error: message };
  }
}
