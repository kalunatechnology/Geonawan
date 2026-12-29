import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "../styles/motion.css";
import SiteMotionController from "@/components/layout/SiteMotionController";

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
  title: {
    default: process.env.NEXT_PUBLIC_SITE_NAME || "Goenawan Permadi",
    template: `%s | ${process.env.NEXT_PUBLIC_SITE_NAME || "Goenawan Permadi"}`,
  },
  description:
    "Website & Content Management System Goenawan Permadi dengan Centralized Media Management (WebP Auto-Optimization).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={figtree.variable}>
      <body className="min-h-screen font-sans antialiased">
        <SiteMotionController />
        {children}
      </body>
    </html>
  );
}
