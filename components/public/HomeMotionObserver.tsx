"use client";

import { useEffect } from "react";

/**
 * Mengelola IntersectionObserver untuk elemen reveal, wipe foto, dan SVG scribble
 * di halaman utama secara ringan tanpa library animasi tambahan.
 */
export default function HomeMotionObserver() {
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
      "[data-reveal], [data-wipe], [data-scribble]",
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
      { threshold: 0.15 },
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, []);

  return null;
}
