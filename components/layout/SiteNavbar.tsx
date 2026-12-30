"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const MENU_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "Kisah Saya (About)" },
  { href: "/principle", label: "Prinsipil" },
  { href: "/karya", label: "Karya Utama" },
  { href: "/articles", label: "Artikel" },
  { href: "/newsletter", label: "Newsletter" },
  { href: "/contact", label: "Contact" },
];

interface SiteNavbarProps {
  variant?: "hero-overlay" | "white" | "article-green";
}

/**
 * Navbar minimalis sesuai desain SVG asli:
 * - Kiri: Logo bulat putih/hitam bertuliskan "GP" (muncul halus saat scroll melewati ~65% hero)
 * - Kanan: Ikon Hamburger (≡) dengan offset vertikal halus via --header-scroll-offset
 * - Overlay: Fullscreen drawer dengan clip-path wipe & staggered menu items
 */
export default function SiteNavbar({ variant = "white" }: SiteNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const isOverlay = variant === "hero-overlay";
  const isGreen = variant === "article-green";

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const offset = Math.min(8, Math.max(0, scrollY * 0.03));
      document.documentElement.style.setProperty(
        "--header-scroll-offset",
        `${offset.toFixed(2)}px`,
      );

      if (isOverlay) {
        const heroThreshold = window.innerHeight * 0.88 * 0.65;
        setScrolledPastHero(scrollY >= heroThreshold);
      }
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isOverlay]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const showLogo = !isOverlay || scrolledPastHero;

  return (
    <>
      <header
        className={
          isOverlay
            ? "pointer-events-none fixed inset-x-0 top-0 z-40 bg-transparent"
            : isGreen
              ? "sticky top-0 z-40 bg-[#F5F5F5]/95 backdrop-blur-sm"
              : "sticky top-0 z-40 bg-white/95 backdrop-blur-sm"
        }
      >
        <div
          className={`mx-auto flex max-w-[1760px] items-center justify-between px-6 lg:px-14 ${
            isOverlay ? "py-6 lg:py-8" : "py-3.5 lg:py-4"
          }`}
        >
          {/* Logo Bulat GP (muncul halus saat melewati ~65% hero pada hero-overlay) */}
          <Link
            href="/"
            aria-label="Beranda Goenawan Permadi"
            style={{
              transitionTimingFunction: "var(--ease-snappy)",
              transitionDuration: "var(--dur-micro)",
            }}
            className={`pointer-events-auto flex items-center justify-center rounded-full font-serif font-black tracking-tighter transition-[opacity,transform] hover:scale-105 ${
              showLogo
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0"
            } ${
              isOverlay
                ? "h-12 w-12 bg-white text-xl text-[#252525] shadow-sm"
                : isGreen
                  ? "h-11 w-11 bg-[#355143] text-lg text-[#F7F7F7]"
                  : "h-11 w-11 bg-[#0D0D0D] text-lg text-white"
            }`}
          >
            GP
          </Link>

          {/* Ikon Hamburger kanan atas */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu navigasi"
            aria-expanded={open}
            style={{ transform: "translateY(var(--header-scroll-offset))" }}
            className={`pointer-events-auto p-2 transition-opacity duration-[var(--dur-micro)] hover:opacity-70 ${
              isOverlay
                ? scrolledPastHero
                  ? "rounded-full bg-black/55 text-white backdrop-blur-xs"
                  : "text-white"
                : isGreen
                  ? "text-[#355143]"
                  : "text-[#0D0D0D]"
            }`}
          >
            <Menu className="h-7 w-7 stroke-[2.2]" />
          </button>
        </div>
      </header>

      {/* Fullscreen Navigation Drawer dengan Clip-Path Wipe */}
      <div
        data-open={open}
        aria-hidden={!open}
        className={`drawer-clip fixed inset-0 z-50 flex flex-col justify-between bg-[#0D0D0D] p-8 text-[#F7F7F7] sm:p-12 ${
          open ? "pointer-events-auto visible opacity-100" : "pointer-events-none invisible opacity-0"
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1760px] flex-1 flex-col justify-between lg:px-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white font-serif text-xl font-black text-[#0D0D0D]">
                GP
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
                style={{
                  transitionTimingFunction: "var(--ease-snappy)",
                  transitionDuration: "var(--dur-button)",
                }}
                className="rounded-full p-2.5 text-white transition-colors hover:bg-white hover:text-[#0D0D0D]"
              >
                <X className="h-7 w-7" />
              </button>
            </div>

            <nav className="mt-14 flex flex-col gap-5">
              {MENU_ITEMS.map((item, idx) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <div
                    key={item.href}
                    data-stagger=""
                    style={{ "--stagger-index": idx } as React.CSSProperties}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      tabIndex={open ? 0 : -1}
                      className={`nav-link-shift text-2xl font-bold tracking-tight sm:text-4xl ${
                        active
                          ? "text-white underline underline-offset-8"
                          : "text-[#F7F7F7]/70 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>

          <div
            data-stagger=""
            style={
              { "--stagger-index": MENU_ITEMS.length } as React.CSSProperties
            }
            className="border-t border-white/15 pt-6"
          >
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
              className="inline-flex items-center border border-white/40 px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors duration-[var(--dur-button)] ease-[var(--ease-snappy)] hover:bg-white hover:text-black"
            >
              CMS &amp; Media Library
            </Link>
            <p className="mt-4 text-xs text-white/50">
              © {new Date().getFullYear()} Goenawan Permadi
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
