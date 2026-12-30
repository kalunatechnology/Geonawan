import type { Metadata } from "next";
import { BRAND, SITE_URL } from "./seo/brand";

export interface SiteNavPillar {
  name: string;
  href: string;
  /** 110–140 karakter agar Google Sitelinks menampilkan snippet 2 baris rapi tanpa terpotong */
  description: string;
  pageType: "AboutPage" | "WebPage" | "CollectionPage" | "ContactPage";
}

/**
 * 6-Pack Google Sitelinks — konsisten 100% dengan 6 halaman pilar nyata di proyek ini:
 * /about, /principle, /karya, /articles, /newsletter, /contact
 */
export const SITE_NAVIGATION_ITEMS: SiteNavPillar[] = [
  {
    name: "Tentang Goenawan",
    href: "/about",
    description:
      "Profil lengkap, latar belakang jurnalisme, dan lini masa perjalanan hidup Goenawan Permadi dalam merawat gagasan publik.",
    pageType: "AboutPage",
  },
  {
    name: "Prinsipil",
    href: "/principle",
    description:
      "Kumpulan prinsip hidup, kejujuran intelektual, dan nilai kepemimpinan yang menjadi kompas setiap karya Goenawan Permadi.",
    pageType: "WebPage",
  },
  {
    name: "Karya Utama",
    href: "/karya",
    description:
      "Koleksi buku, monograf, dan proyek kreatif pilihan Goenawan Permadi yang telah menjangkau ribuan pembaca di Indonesia.",
    pageType: "CollectionPage",
  },
  {
    name: "Artikel",
    href: "/articles",
    description:
      "Arsip lengkap artikel, esai refleksi, dan pemikiran media Goenawan Permadi yang dikelompokkan rapi berdasarkan kategori.",
    pageType: "CollectionPage",
  },
  {
    name: "Newsletter",
    href: "/newsletter",
    description:
      "Berlangganan surat pemikiran pekanan dan telusuri arsip blog Goenawan Permadi bersama pembaca setia setiap minggu.",
    pageType: "CollectionPage",
  },
  {
    name: "Contact",
    href: "/contact",
    description:
      "Hubungi Goenawan Permadi untuk korespondensi redaksi, undangan diskusi publik, wawancara media, dan kolaborasi penulisan.",
    pageType: "ContactPage",
  },
];

export const ORG_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * Root Knowledge Graph (@graph) dipasang 1x di <body> pada app/layout.tsx.
 */
export function buildRootEntityGraph(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: BRAND.name,
        legalName: BRAND.legalName,
        alternateName: [...BRAND.alternateNames],
        url: SITE_URL,
        foundingDate: BRAND.foundingDate,
        email: BRAND.email,
        telephone: BRAND.phone,
        logo: {
          "@type": "ImageObject",
          "@id": `${SITE_URL}/#logo`,
          url: BRAND.logo,
          contentUrl: BRAND.logo,
          caption: BRAND.name,
        },
        image: { "@id": `${SITE_URL}/#logo` },
        address: {
          "@type": "PostalAddress",
          ...BRAND.address,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: BRAND.geo.latitude,
          longitude: BRAND.geo.longitude,
        },
        hasMap: BRAND.hasMap,
        areaServed: BRAND.areaServed.map((a) => ({
          "@type": a.type,
          name: a.name,
        })),
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "editorial",
            email: BRAND.email,
            telephone: BRAND.phone,
            availableLanguage: ["Indonesian"],
          },
        ],
        sameAs: [...BRAND.sameAs],
        knowsAbout: [...BRAND.knowsAbout],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `Layanan & Karya ${BRAND.name}`,
          itemListElement: BRAND.services.map((svc, idx) => ({
            "@type": "Offer",
            position: idx + 1,
            itemOffered: {
              "@type": "Service",
              name: svc.name,
              description: svc.description,
            },
          })),
        },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: BRAND.name,
        alternateName: [...BRAND.alternateNames],
        url: SITE_URL,
        image: BRAND.heroImage,
        jobTitle: BRAND.tagline,
        worksFor: { "@id": ORG_ID },
        sameAs: [...BRAND.sameAs],
        knowsAbout: [...BRAND.knowsAbout],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: BRAND.name,
        alternateName: [...BRAND.alternateNames],
        description: BRAND.description,
        inLanguage: BRAND.inLanguage,
        publisher: { "@id": ORG_ID },
        // Valid SearchAction karena /articles?q= benar-benar berfungsi di aplikasi ini
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/articles?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
        hasPart: SITE_NAVIGATION_ITEMS.map((item) => ({
          "@type": item.pageType,
          "@id": `${SITE_URL}${item.href}#webpage`,
          url: `${SITE_URL}${item.href}`,
          name: item.name,
          description: item.description,
        })),
      },
      // 6 SiteNavigationElement langsung di @graph (tanpa dibungkus ItemList tanpa ListItem)
      ...SITE_NAVIGATION_ITEMS.map((item) => ({
        "@type": "SiteNavigationElement",
        "@id": `${SITE_URL}${item.href}#nav`,
        name: item.name,
        description: item.description,
        url: `${SITE_URL}${item.href}`,
      })),
    ],
  };
}

export function buildHomeWebPageGraph(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/#webpage`,
    url: SITE_URL,
    name: `${BRAND.name} | ${BRAND.tagline}`,
    description: BRAND.description,
    inLanguage: BRAND.inLanguage,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: BRAND.heroImage,
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export function buildSectionPageGraph(params: {
  path: string;
  title: string;
  description: string;
  pageType?: "WebPage" | "AboutPage" | "CollectionPage" | "ContactPage" | "ItemPage";
  breadcrumbs: BreadcrumbItem[];
  extraNodes?: Record<string, unknown>[];
}): Record<string, unknown> {
  const fullUrl = `${SITE_URL}${params.path}`;
  const breadcrumbId = `${fullUrl}#breadcrumb`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: params.breadcrumbs.map((bc, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: bc.name,
          item: `${SITE_URL}${bc.href === "/" ? "" : bc.href}`,
        })),
      },
      {
        "@type": params.pageType || "WebPage",
        "@id": `${fullUrl}#webpage`,
        url: fullUrl,
        name: params.title,
        description: params.description,
        inLanguage: BRAND.inLanguage,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORG_ID },
        breadcrumb: { "@id": breadcrumbId },
      },
      ...(params.extraNodes || []),
    ],
  };
}

/**
 * Helper Metadata Next.js dengan proteksi shallow-replace:
 * Selalu menyertakan `openGraph.images` dan `twitter.images` agar tidak pernah hilang.
 */
export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  image?: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
}): Metadata {
  const ogImage = params.image || BRAND.heroImage;
  const fullTitle = params.absoluteTitle
    ? params.title
    : `${params.title} | ${BRAND.name}`;

  return {
    title: params.absoluteTitle ? { absolute: params.title } : params.title,
    description: params.description,
    alternates: {
      canonical: params.path,
    },
    openGraph: {
      type: params.type || "website",
      locale: BRAND.locale,
      url: `${SITE_URL}${params.path === "/" ? "" : params.path}`,
      siteName: BRAND.name,
      title: fullTitle,
      description: params.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: params.description,
      images: [ogImage],
    },
  };
}
