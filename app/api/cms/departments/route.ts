import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireDpopPermission } from "@/lib/auth/session";

const departmentSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .transform((v) => v.toUpperCase().replace(/[^A-Z0-9_-]/g, "")),
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(1000).optional().nullable(),
});

export async function GET() {
  try {
    const items = await prisma.department.findMany({
      include: {
        _count: { select: { users: true, articles: true } },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ items });
  } catch (err) {
    console.error("[GET /api/cms/departments]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireDpopPermission(req, "MANAGE_USERS");
    const body = await req.json();
    const parsed = departmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data departemen tidak valid" },
        { status: 400 }
      );
    }

    const exists = await prisma.department.findUnique({
      where: { code: parsed.data.code },
    });
    if (exists) {
      return NextResponse.json(
        { error: `Kode departemen ${parsed.data.code} sudah digunakan.` },
        { status: 409 }
      );
    }

    const item = await prisma.department.create({
      data: {
        code: parsed.data.code,
        name: parsed.data.name,
        description: parsed.data.description ?? null,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/cms/departments]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
