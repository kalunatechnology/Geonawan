import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("MANAGE_ARTICLES");
    const { id } = await context.params;

    const revisions = await prisma.articleRevision.findMany({
      where: { articleId: id },
      include: {
        changedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { version: "desc" },
      take: 30,
    });

    return NextResponse.json({ items: revisions });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[GET /api/cms/articles/[id]/revisions]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
