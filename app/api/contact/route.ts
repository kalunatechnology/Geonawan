import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import nodemailer from "nodemailer";
import { checkRateLimit } from "@/lib/security/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email: z.string().trim().email("Format email tidak valid").max(180),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter").max(4000),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit({
    key: `contact:${ip}`,
    maxRequests: 8,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Silakan tunggu sebentar." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 },
      );
    }

    const { name, email, message } = parsed.data;

    // Kirim via SMTP jika variabel SMTP tersedia di .env
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO_EMAIL || process.env.SMTP_USER,
        replyTo: email,
        subject: `[Pesan Website] Dari ${name}`,
        text: `Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`,
      });
    } else {
      console.info("[Contact Message]", {
        name,
        email,
        message,
        at: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      ok: true,
      message:
        "Terima kasih! Pesan Anda telah terkirim dan akan segera dibaca oleh tim Om Goen.",
    });
  } catch (err) {
    console.error("[Contact API Error]", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengirim pesan." },
      { status: 500 },
    );
  }
}
