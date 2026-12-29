import { NextRequest, NextResponse } from "next/server";
import type { VariantName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getMediaStorageService } from "@/lib/storage";

const VALID_VARIANTS = new Set<VariantName>([
  "THUMBNAIL",
  "SMALL",
  "MEDIUM",
  "LARGE",
  "XLARGE",
]);

/**
 * Serves versioned immutable WebP derivatives:
 * /media/{media_id}/v{version}/{variant}.webp
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string; version: string; variant: string }> }
) {
  try {
    const { id, version: versionStr, variant: variantFile } = await context.params;

    const versionMatch = /^v(\d+)$/.exec(versionStr);
    if (!versionMatch) {
      return NextResponse.json({ error: "Invalid media version" }, { status: 400 });
    }
    const requestedVersion = Number(versionMatch[1]);

    const [rawName, rawExt] = variantFile.split(".");
    const variantName = rawName.toUpperCase() as VariantName;
    if (!VALID_VARIANTS.has(variantName) || rawExt !== "webp") {
      return NextResponse.json({ error: "Invalid variant" }, { status: 400 });
    }

    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
      include: {
        variants: {
          where: { variantName, format: "webp", status: "READY" },
        },
      },
    });

    if (!asset || asset.deletedAt || asset.visibility !== "PUBLIC") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (asset.version !== requestedVersion) {
      return NextResponse.json({ error: "Version superseded" }, { status: 404 });
    }

    const variant = asset.variants[0];
    if (!variant) {
      return NextResponse.json({ error: "Variant not ready" }, { status: 404 });
    }

    const storage = getMediaStorageService();
    const exists = await storage.exists(variant.storageKey);
    if (!exists) {
      return NextResponse.json({ error: "File missing" }, { status: 404 });
    }

    const buffer = await storage.readFile(variant.storageKey);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(buffer.byteLength),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("[GET /media/[id]/[version]/[variant]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
