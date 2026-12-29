"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Global Motion Controller:
 * Menginisialisasi ulang IntersectionObserver dan SVG scribble path setiap perpindahan route,
 * memastikan tidak ada elemen yang tersangkut di opacity: 0 saat navigasi SPA.
 */
export default function SiteMotionController() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const scribblePaths = document.querySelectorAll<SVGPathElement>(
      "[data-scribble-path]",
    );
    scribblePaths.forEach((path) => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = prefersReducedMotion ? "0" : `${length}`;
    });

    const targets = document.querySelectorAll<HTMLElement>(
      "[data-reveal], [data-wipe], [data-scribble], .mm-grid-stagger",
    );

    if (prefersReducedMotion) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add("is-visible");

          const path = el.querySelector<SVGPathElement>("[data-scribble-path]");
          if (path) {
            path.style.strokeDashoffset = "0";
          }

          observer.unobserve(el);
        });
      },
      { threshold: 0.12 },
    );

    targets.forEach((el) => {
      // Jika sudah terlihat di viewport awal, langsung aktifkan agar tidak berkedip
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
        el.classList.add("is-visible");
        const path = el.querySelector<SVGPathElement>("[data-scribble-path]");
        if (path) {
          path.style.strokeDashoffset = "0";
        }
      } else {
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
