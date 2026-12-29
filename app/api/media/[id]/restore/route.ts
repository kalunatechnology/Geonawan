import { NextRequest, NextResponse } from "next/server";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { MediaServiceError, restoreMediaAsset } from "@/lib/media/service";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requirePermission("DELETE_MEDIA");
    const { id } = await context.params;
    const restored = await restoreMediaAsset(id, user.id);
    return NextResponse.json({ media: restored });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof MediaServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/media/[id]/restore]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
