/**
 * Single Source of Truth untuk identitas entitas Brand & Canonical SITE_URL.
 * Wajib diimpor oleh seluruh file SEO: layout.tsx, page.tsx, sitemap.ts, robots.ts, seo.ts, indexnow.ts.
 */

const PRODUCTION_CANONICAL_URL = "https://www.goenawanpermadi.com";

function resolveCanonicalSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  if (!raw) return PRODUCTION_CANONICAL_URL;

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    // Proteksi keras: jangan pernah pakai preview *.vercel.app atau localhost sebagai canonical
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".vercel.app") ||
      host.endsWith(".local")
    ) {
      return PRODUCTION_CANONICAL_URL;
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return PRODUCTION_CANONICAL_URL;
  }
}

export const SITE_URL = resolveCanonicalSiteUrl();
export const CANONICAL_HOST = new URL(SITE_URL).hostname;

export const BRAND = {
  name: "Goenawan Permadi",
  shortName: "GP",
  legalName: "Goenawan Permadi Editorial & Konsultan Media",
  tagline: "Penulis, Jurnalis & Konsultan Media Jawa Tengah",
  description:
    "Portal resmi Goenawan Permadi (Om Goen) — menghimpun esai, artikel refleksi, prinsip hidup, buku, karya utama, dan newsletter mingguan.",
  alternateNames: [
    "Om Goen",
    "GoenPermadi",
    "Goenawan Ermadi",
    "Goenawan Permadi Official",
  ],
  foundingDate: "2010",
  founder: "Goenawan Permadi",
  inLanguage: "id-ID",
  locale: "id_ID",
  areaServed: [
    { name: "Jawa Tengah", type: "AdministrativeArea" as const },
    { name: "Indonesia", type: "Country" as const },
  ],
  email: "hello@goenawanpermadi.com",
  phone: "+62-24-0000-0000",
  address: {
    streetAddress: "Semarang",
    addressLocality: "Semarang",
    addressRegion: "Jawa Tengah",
    postalCode: "50132",
    addressCountry: "ID",
  },
  geo: {
    latitude: -6.966667,
    longitude: 110.416664,
  },
  hasMap: "https://maps.google.com/?q=Semarang,+Jawa+Tengah",
  logo: `${SITE_URL}/images/design/homepage-image0_1_50-9c4887.webp`,
  favicon: "/favicon.ico",
  heroImage: `${SITE_URL}/images/design/homepage-image0_1_50-9c4887.webp`,
  heroImagePath: "/images/design/homepage-image0_1_50-9c4887.webp",
  articleFallbackImage: `${SITE_URL}/images/design/article-page-image0_7_1855-b7dda0.webp`,
  sameAs: [
    "https://www.facebook.com",
    "https://www.youtube.com",
    "https://www.instagram.com",
    "https://x.com",
    "https://www.linkedin.com",
  ],
  knowsAbout: [
    "Jurnalisme",
    "Konsultansi Media",
    "Kepemimpinan",
    "Penulisan Editorial",
    "Literasi Publik",
    "Budaya Organisasi",
  ],
  services: [
    {
      name: "Konsultansi Media & Strategi Komunikasi",
      description:
        "Pendampingan strategis tata kelola media, redaksi, dan komunikasi publik di Jawa Tengah dan Indonesia.",
    },
    {
      name: "Penulisan Buku & Karya Editorial",
      description:
        "Penerbitan buku, monograf, dan esai panjang mengenai kepemimpinan, jurnalisme, dan refleksi kemanusiaan.",
    },
    {
      name: "Forum Diskusi & Pembicara Publik",
      description:
        "Sesi diskusi lintas generasi, seminar literasi media, dan berbagi perspektif kepemimpinan.",
    },
  ],
} as const;
