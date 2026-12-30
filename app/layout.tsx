import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { BRAND, SITE_URL } from "@/lib/seo/brand";
import { buildRootEntityGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

const figtree = localFont({
  src: [
    {
      path: "./fonts/Figtree-Variable.ttf",
      weight: "300 900",
      style: "normal",
    },
    {
      path: "./fonts/Figtree-Italic-Variable.ttf",
      weight: "300 900",
      style: "italic",
    },
  ],
  variable: "--font-figtree",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} | ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: BRAND.locale,
    url: SITE_URL,
    siteName: BRAND.name,
    title: `${BRAND.name} | ${BRAND.tagline}`,
    description: BRAND.description,
    images: [
      {
        url: BRAND.heroImage,
        width: 1200,
        height: 630,
        alt: `${BRAND.name} — ${BRAND.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | ${BRAND.tagline}`,
    description: BRAND.description,
    images: [BRAND.heroImage],
  },
  icons: {
    icon: BRAND.favicon,
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={figtree.variable}>
      <body className="min-h-screen font-sans antialiased">
        <JsonLd id="root-entity-graph" data={buildRootEntityGraph()} />
        {children}
      </body>
    </html>
  );
}
