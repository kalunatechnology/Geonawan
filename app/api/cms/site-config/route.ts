import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireDpopPermission } from "@/lib/auth/session";
import {
  getSiteContentConfig,
  saveSiteContentConfig,
} from "@/lib/cms/site-config";

const siteConfigSchema = z.object({
  heroTitle: z.string().trim().min(1).max(120).optional(),
  heroBio: z.string().trim().max(1000).optional(),
  heroMotto: z.string().trim().max(120).optional(),
  ratingLabel: z.string().trim().max(120).optional(),
  statCopiesValue: z.string().trim().max(40).optional(),
  statCopiesLabel: z.string().trim().max(80).optional(),
  statProjectsValue: z.string().trim().max(40).optional(),
  statProjectsLabel: z.string().trim().max(80).optional(),
  homeAboutQuote: z.string().trim().max(250).optional(),
  homeAboutSubtitle: z.string().trim().max(250).optional(),
  aboutCtaQuote: z.string().trim().max(250).optional(),
  aboutCtaSubtitle: z.string().trim().max(250).optional(),
  principleCtaQuote: z.string().trim().max(250).optional(),
  principleCtaSubtitle: z.string().trim().max(250).optional(),
  quickLink1Label: z.string().trim().max(80).optional(),
  quickLink1Href: z.string().trim().max(300).optional(),
  quickLink2Label: z.string().trim().max(80).optional(),
  quickLink2Href: z.string().trim().max(300).optional(),
  socialFacebook: z.string().trim().max(300).optional(),
  socialYoutube: z.string().trim().max(300).optional(),
  socialInstagram: z.string().trim().max(300).optional(),
  socialX: z.string().trim().max(300).optional(),
  socialLinkedin: z.string().trim().max(300).optional(),
});

export async function GET() {
  try {
    const config = await getSiteContentConfig();
    return NextResponse.json({ config });
  } catch (err) {
    console.error("[GET /api/cms/site-config]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireDpopPermission(req, "MANAGE_ARTICLES");
    const body = await req.json();
    const parsed = siteConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data konfigurasi tidak valid", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await saveSiteContentConfig(parsed.data, user.id);
    return NextResponse.json({ config: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[PATCH /api/cms/site-config]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
