import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { getMediaStorageService } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
    });

    if (!asset || asset.deletedAt) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    if (asset.visibility === "PRIVATE") {
      await requirePermission("VIEW_PRIVATE_MEDIA");
    }

    const storage = getMediaStorageService();
    const exists = await storage.exists(asset.storageKey);
    if (!exists) {
      return NextResponse.json({ error: "File missing on storage" }, { status: 404 });
    }

    const buffer = await storage.readFile(asset.storageKey);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(buffer.byteLength),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control":
          asset.visibility === "PRIVATE"
            ? "private, no-store"
            : "public, max-age=3600",
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[GET /api/media/[id]/file]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
