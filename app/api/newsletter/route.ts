import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/security/rate-limit";

const newsletterSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email: z.string().trim().email("Format email tidak valid").max(180),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit({
    key: `newsletter:${ip}`,
    maxRequests: 10,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Coba lagi sebentar lagi." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 },
      );
    }

    // Log subscription (ready to connect with SMTP / mailing provider when configured)
    console.info("[Newsletter Subscribe]", {
      name: parsed.data.name,
      email: parsed.data.email,
      at: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      message: `Terima kasih, ${parsed.data.name}. Email ${parsed.data.email} berhasil terdaftar di Newsletter Om Goen.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak dapat diproses." },
      { status: 400 },
    );
  }
}
