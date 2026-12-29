import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  hashPassword,
  requireDpopPermission,
} from "@/lib/auth/session";

const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(191).optional(),
  role: z.enum(["ADMIN", "EDITOR", "AUTHOR", "VIEWER"]).optional(),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(8, "Password baru minimal 8 karakter").max(128).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireDpopPermission(req, "MANAGE_USERS");
    const { id } = await context.params;

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const d = parsed.data;

    // Prevent admin from accidentally locking themselves out
    if (actor.id === id && d.isActive === false) {
      return NextResponse.json(
        { error: "Anda tidak dapat menonaktifkan akun Anda sendiri." },
        { status: 400 }
      );
    }

    const passwordHash = d.newPassword
      ? await hashPassword(d.newPassword)
      : undefined;

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.role !== undefined ? { role: d.role } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(passwordHash ? { passwordHash } : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      item: updated,
      passwordChanged: Boolean(passwordHash),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[PATCH /api/cms/users/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireDpopPermission(req, "MANAGE_USERS");
    const { id } = await context.params;

    if (actor.id === id) {
      return NextResponse.json(
        { error: "Anda tidak dapat menghapus akun yang sedang digunakan." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: { _count: { select: { articles: true, mediaAssets: true } } },
    });
    if (!user) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    if (user._count.articles > 0 || user._count.mediaAssets > 0) {
      return NextResponse.json(
        {
          error:
            "User masih memiliki artikel atau media terkait. Nonaktifkan akun saja alih-alih menghapus permanen.",
        },
        { status: 409 }
      );
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[DELETE /api/cms/users/[id]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
