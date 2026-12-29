import { prisma } from "@/lib/prisma";

export interface SiteContentConfig {
  heroTitle: string;
  heroBio: string;
  heroMotto: string;
  ratingLabel: string;
  statCopiesValue: string;
  statCopiesLabel: string;
  statProjectsValue: string;
  statProjectsLabel: string;
  homeAboutQuote: string;
  homeAboutSubtitle: string;
  aboutCtaQuote: string;
  aboutCtaSubtitle: string;
  principleCtaQuote: string;
  principleCtaSubtitle: string;
  quickLink1Label: string;
  quickLink1Href: string;
  quickLink2Label: string;
  quickLink2Href: string;
  socialFacebook: string;
  socialYoutube: string;
  socialInstagram: string;
  socialX: string;
  socialLinkedin: string;
}

export const DEFAULT_SITE_CONFIG: SiteContentConfig = {
  heroTitle: "Goenawan Permadi",
  heroBio:
    "Penulis, jurnalis, dan konsultan media di Jawa Tengah. Merawat gagasan, prinsip hidup, dan karya editorial untuk ruang publik yang jernih.",
  heroMotto: "MOTTO HIDUP / 2026",
  ratingLabel: "4.8 di Google Books",
  statCopiesValue: "20k",
  statCopiesLabel: "EKSEMPLAR TERJUAL",
  statProjectsValue: "85+",
  statProjectsLabel: "PROYEK KREATIF",
  homeAboutQuote: "QUOTE YANG MENGINSPIRASI",
  homeAboutSubtitle: "BACA LEBIH LANJUT KISAH MENGINSPIRASI DARI SAYA",
  aboutCtaQuote: "QUOTE YANG MENGINSPIRASI",
  aboutCtaSubtitle: "JADILAH YANG TERBAIK DARI SEKARANG",
  principleCtaQuote: "QUOTE DARI GOENAWAN",
  principleCtaSubtitle: "JADILAH YANG TERBAIK DARI SEKARANG",
  quickLink1Label: "Arsip Artikel",
  quickLink1Href: "/articles",
  quickLink2Label: "Panel CMS",
  quickLink2Href: "/admin",
  socialFacebook: "https://facebook.com",
  socialYoutube: "https://youtube.com",
  socialInstagram: "https://instagram.com",
  socialX: "https://x.com",
  socialLinkedin: "https://linkedin.com",
};

const CONFIG_KEY = "site_content_v1";

export async function getSiteContentConfig(): Promise<SiteContentConfig> {
  try {
    const row = await prisma.siteConfig.findUnique({
      where: { key: CONFIG_KEY },
    });
    if (!row || typeof row.valueJson !== "object" || row.valueJson === null) {
      return DEFAULT_SITE_CONFIG;
    }
    return {
      ...DEFAULT_SITE_CONFIG,
      ...(row.valueJson as Partial<SiteContentConfig>),
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function saveSiteContentConfig(
  patch: Partial<SiteContentConfig>,
  updatedById?: string
): Promise<SiteContentConfig> {
  const current = await getSiteContentConfig();
  const merged: SiteContentConfig = { ...current, ...patch };
  await prisma.siteConfig.upsert({
    where: { key: CONFIG_KEY },
    update: {
      valueJson: merged as unknown as object,
      updatedById: updatedById ?? null,
    },
    create: {
      key: CONFIG_KEY,
      valueJson: merged as unknown as object,
      updatedById: updatedById ?? null,
    },
  });
  return merged;
}
