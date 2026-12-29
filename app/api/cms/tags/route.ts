import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { slugify } from "@/lib/cms/blocks";

const tagSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().optional(),
  description: z.string().max(1000).optional().nullable(),
});

export async function GET() {
  const tags = await prisma.tag.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ items: tags });
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission("MANAGE_TAXONOMY");
    const body = await req.json();
    const parsed = tagSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid tag payload" }, { status: 400 });
    }

    const slug = slugify(parsed.data.slug || parsed.data.name);
    const existing = await prisma.tag.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: "Tag slug already exists" }, { status: 409 });
    }

    const created = await prisma.tag.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
      },
    });
    return NextResponse.json({ tag: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
