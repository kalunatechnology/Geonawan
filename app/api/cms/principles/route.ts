import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";

const principleSchema = z.object({
  title: z.string().min(1).max(180),
  summary: z.string().min(1).max(3000),
  showOnAbout: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export async function GET() {
  try {
    const items = await prisma.principleItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ items });
  } catch (err) {
    console.error("[GET /api/cms/principles]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission("MANAGE_ARTICLES");
    const body = await req.json();
    const parsed = principleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }
    const item = await prisma.principleItem.create({ data: parsed.data });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
