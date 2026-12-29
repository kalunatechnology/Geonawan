import { NextRequest, NextResponse } from "next/server";
import { AuthError, requirePermission } from "@/lib/auth/session";
import {
  buildMediaPublicUrls,
  MediaServiceError,
  replaceMediaAsset,
} from "@/lib/media/service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requirePermission("REPLACE_MEDIA");
    const { id } = await context.params;

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No replacement file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const updated = await replaceMediaAsset({
      mediaId: id,
      buffer,
      originalName: file.name,
      userId: user.id,
    });

    return NextResponse.json({
      media: updated ? { ...updated, urls: buildMediaPublicUrls(updated) } : null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof MediaServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/media/[id]/replace]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
