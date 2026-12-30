import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireDpopPermission } from "@/lib/auth/session";
import { submitIndexNowUrls } from "@/lib/seo/indexnow";

const schema = z.object({
  urls: z.array(z.string().min(1)).max(100).optional(),
});

export async function POST(req: NextRequest) {
  try {
    await requireDpopPermission(req, "MANAGE_MAINTENANCE");
    const body = await req.json().catch(() => ({}));
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Format URL tidak valid" }, { status: 400 });
    }

    const result = await submitIndexNowUrls(parsed.data.urls);
    return NextResponse.json(result, { status: result.ok ? 200 : 202 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/seo/indexnow]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
