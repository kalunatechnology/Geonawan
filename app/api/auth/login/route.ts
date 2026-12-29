import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, verifyPassword } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { DpopError, verifyDpopProof } from "@/lib/auth/dpop";

const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit({
    key: `auth:login:${ip}`,
    maxRequests: 15,
    windowMs: 60 * 1000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Silakan coba 1 menit lagi." },
      { status: 429 }
    );
  }

  try {
    // Verify optional/required DPoP proof from browser device key (RFC 9449)
    let dpopJkt: string | undefined;
    const dpopHeader = req.headers.get("dpop");
    if (dpopHeader) {
      try {
        const verified = await verifyDpopProof({
          proofHeader: dpopHeader,
          expectedMethod: "POST",
          expectedUrl: req.url,
        });
        dpopJkt = verified.jkt;
      } catch (err) {
        const msg =
          err instanceof DpopError ? err.message : "DPoP proof tidak valid";
        return NextResponse.json(
          { error: `Verifikasi perangkat (DPoP) gagal: ${msg}` },
          { status: 401 }
        );
      }
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Format email atau password tidak valid" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        {
          error:
            "Akun tidak ditemukan. Pastikan email benar atau jalankan 'npx prisma db seed' untuk membuat akun admin awal.",
        },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Akun ini sedang dinonaktifkan oleh Administrator." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Password salah. Silakan periksa kembali password Anda." },
        { status: 401 }
      );
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      dpopJkt,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      dpopBound: Boolean(dpopJkt),
      deviceFingerprint: dpopJkt ? dpopJkt.slice(0, 12) : null,
    });
  } catch (err) {
    console.error("[auth/login]", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat proses login." },
      { status: 500 }
    );
  }
}
