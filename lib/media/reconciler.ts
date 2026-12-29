import { prisma } from "@/lib/prisma";
import { getMediaStorageService } from "@/lib/storage";
import { RASTER_MIME_TYPES } from "./presets";

export interface ReconciliationReport {
  checkedAt: string;
  totalAssetsInDb: number;
  totalFilesOnDisk: number;
  missingOriginals: Array<{ mediaId: string; storageKey: string }>;
  incompleteVariants: Array<{ mediaId: string; variantCount: number }>;
  orphanedFilesOnDisk: string[];
  unusedMediaIds: string[];
  duplicateChecksums: Array<{ checksumSha256: string; mediaIds: string[] }>;
  purgedExpiredCount: number;
}

export async function runMediaReconciliation(options?: {
  purgeExpired?: boolean;
}): Promise<ReconciliationReport> {
  const storage = getMediaStorageService();

  const assets = await prisma.mediaAsset.findMany({
    where: { deletedAt: null },
    include: {
      variants: true,
      _count: { select: { usages: true } },
    },
  });

  const knownStorageKeys = new Set<string>();
  const missingOriginals: Array<{ mediaId: string; storageKey: string }> = [];
  const incompleteVariants: Array<{ mediaId: string; variantCount: number }> = [];
  const unusedMediaIds: string[] = [];
  const checksumMap = new Map<string, string[]>();

  for (const asset of assets) {
    knownStorageKeys.add(asset.storageKey);
    for (const v of asset.variants) {
      knownStorageKeys.add(v.storageKey);
    }

    const exists = await storage.exists(asset.storageKey);
    if (!exists) {
      missingOriginals.push({ mediaId: asset.id, storageKey: asset.storageKey });
    }

    if (
      RASTER_MIME_TYPES.has(asset.mimeType) &&
      asset.status === "READY" &&
      asset.variants.length < 4
    ) {
      incompleteVariants.push({
        mediaId: asset.id,
        variantCount: asset.variants.length,
      });
    }

    if (asset._count.usages === 0) {
      unusedMediaIds.push(asset.id);
    }

    const list = checksumMap.get(asset.checksumSha256) ?? [];
    list.push(asset.id);
    checksumMap.set(asset.checksumSha256, list);
  }

  const duplicateChecksums = Array.from(checksumMap.entries())
    .filter(([, ids]) => ids.length > 1)
    .map(([checksumSha256, mediaIds]) => ({ checksumSha256, mediaIds }));

  const diskOriginalKeys = await storage.listAllStorageKeys("originals");
  const diskDerivativeKeys = await storage.listAllStorageKeys("derivatives");
  const diskDocumentKeys = await storage.listAllStorageKeys("documents");
  const allDiskKeys = [...diskOriginalKeys, ...diskDerivativeKeys, ...diskDocumentKeys];

  const orphanedFilesOnDisk = allDiskKeys.filter((k) => !knownStorageKeys.has(k));

  let purgedExpiredCount = 0;
  if (options?.purgeExpired) {
    const expired = await prisma.mediaAsset.findMany({
      where: {
        status: "PENDING_DELETE",
        deleteAfterAt: { lte: new Date() },
        deletedAt: null,
      },
      include: {
        variants: true,
        _count: { select: { usages: true } },
      },
    });

    for (const item of expired) {
      // Re-verify zero usages before physical deletion
      if (item._count.usages > 0) continue;

      await storage.deleteFile(item.storageKey);
      for (const v of item.variants) {
        await storage.deleteFile(v.storageKey);
      }

      await prisma.mediaAsset.update({
        where: { id: item.id },
        data: { deletedAt: new Date(), status: "ARCHIVED" },
      });

      await prisma.mediaAuditLog.create({
        data: {
          mediaId: item.id,
          action: "MEDIA_PERMANENTLY_PURGED",
          detailsJson: { storageKey: item.storageKey },
        },
      });

      purgedExpiredCount += 1;
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    totalAssetsInDb: assets.length,
    totalFilesOnDisk: allDiskKeys.length,
    missingOriginals,
    incompleteVariants,
    orphanedFilesOnDisk,
    unusedMediaIds,
    duplicateChecksums,
    purgedExpiredCount,
  };
}
