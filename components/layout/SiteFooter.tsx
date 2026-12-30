import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSiteContentConfig } from "@/lib/cms/site-config";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface SiteFooterProps {
  theme?: "monochrome" | "green";
}

/**
 * Footer raksasa (1920x1200) persis sesuai desain SVG & 100% dinamis dari CMS SiteConfig:
 * - Kiri: TENTANG (Kisah Saya, Prinsipil) | KARYA (Buku, Artikel, Berita) | Contact | Quick Links 1 & 2
 * - Tengah: Potret 600x800
 * - Kanan: SOCIAL MEDIA (Facebook, Youtube, Instagram, X, LinkedIn + panah ↗)
 */
export default async function SiteFooter({
  theme = "monochrome",
}: SiteFooterProps) {
  const isGreen = theme === "green";
  const cfg = await getSiteContentConfig();

  const socials = [
    { label: "Facebook", href: cfg.socialFacebook },
    { label: "Youtube", href: cfg.socialYoutube },
    { label: "Instagram", href: cfg.socialInstagram },
    { label: "X", href: cfg.socialX },
    { label: "LinkedIn", href: cfg.socialLinkedin },
  ].filter((s) => Boolean(s.href));

  return (
    <footer
      className={
        isGreen ? "bg-[#355143] text-[#F7F7F7]" : "bg-black text-[#F7F7F7]"
      }
    >
      <div className="mx-auto max-w-[1760px] px-6 py-24 lg:px-14 lg:py-32">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Kiri: Menu Bertingkat */}
          <div className="space-y-8 lg:col-span-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#F7F7F7]/50 uppercase">
                TENTANG
              </p>
              <ul className="mt-3 space-y-2 text-2xl font-bold tracking-tight">
                <li>
                  <Link href="/about" className="mm-link">
                    Kisah Saya
                  </Link>
                </li>
                <li>
                  <Link href="/principle" className="mm-link">
                    Prinsipil
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#F7F7F7]/50 uppercase">
                KARYA
              </p>
              <ul className="mt-3 space-y-2 text-2xl font-bold tracking-tight">
                <li>
                  <Link href="/karya" className="hover:underline">
                    Buku
                  </Link>
                </li>
                <li>
                  <Link href="/articles" className="hover:underline">
                    Artikel
                  </Link>
                </li>
                <li>
                  <Link href="/newsletter" className="hover:underline">
                    Berita
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4 pt-2 text-2xl font-bold tracking-tight">
              <div>
                <Link href="/contact" className="hover:underline">
                  Contact
                </Link>
              </div>
              {cfg.quickLink1Label && (
                <div>
                  <Link
                    href={cfg.quickLink1Href || "/articles"}
                    className="hover:underline"
                  >
                    {cfg.quickLink1Label}
                  </Link>
                </div>
              )}
              {cfg.quickLink2Label && (
                <div>
                  <Link
                    href={cfg.quickLink2Href || "/admin"}
                    className="hover:underline"
                  >
                    {cfg.quickLink2Label}
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Tengah: Potret 600x800 */}
          <div className="flex justify-center lg:col-span-6">
            <ScrollReveal variant="scale-settle" className="w-full max-w-[480px]">
              <div className="mm-img-wrap aspect-[3/4] w-full bg-[#D9D9D9]">
                <img
                  src="/images/design/article-page-image1_7_1855-ada58b.webp"
                  alt="Goenawan Permadi"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </ScrollReveal>
          </div>

          {/* Kanan: SOCIAL MEDIA + ↗ */}
          <div className="lg:col-span-3 lg:pl-10">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#F7F7F7]/50 uppercase">
              SOCIAL MEDIA
            </p>
            <ul className="mt-4 space-y-2.5 text-2xl font-bold tracking-tight">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mm-link group inline-flex items-center gap-1.5 text-[#F7F7F7]/90 hover:text-white"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="h-5 w-5 opacity-70 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
