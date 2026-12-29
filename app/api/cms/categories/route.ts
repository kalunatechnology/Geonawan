import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { slugify } from "@/lib/cms/blocks";

const categorySchema = z.object({
  name: z.string().min(1).max(150),
  slug: z.string().optional(),
  description: z.string().max(1000).optional().nullable(),
  parentId: z.string().optional().nullable(),
});

export async function GET() {
  const categories = await prisma.category.findMany({
    include: {
      parent: { select: { id: true, name: true, slug: true } },
      _count: { select: { articles: true, children: true } },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ items: categories });
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission("MANAGE_TAXONOMY");
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid category payload" }, { status: 400 });
    }

    const slug = slugify(parsed.data.slug || parsed.data.name);
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: "Category slug already exists" }, { status: 409 });
    }

    const created = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        parentId: parsed.data.parentId || null,
      },
    });
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
