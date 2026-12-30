"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "fade-up" | "fade-in" | "scale-settle" | "slide-left" | "slide-right";
  /** Default false: animates smoothly on both scroll-down and scroll-up */
  once?: boolean;
}

/**
 * Bidirectional editorial scroll reveal (Mark Manson-inspired expo-out motion).
 * Dynamically adapts entrance direction based on whether the user is scrolling down or up.
 */
export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  variant = "fade-up",
  once = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [exitDirection, setExitDirection] = useState<"above" | "below">("below");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(el);
          } else if (!once) {
            // Track whether element exited above or below viewport for directional re-entry
            setExitDirection(
              entry.boundingClientRect.top < 0 ? "above" : "below"
            );
            setVisible(false);
          }
        }
      },
      { threshold: 0.08, rootMargin: "-3% 0px -3% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const hiddenClass =
    variant === "fade-up"
      ? exitDirection === "above"
        ? "opacity-0 -translate-y-7"
        : "opacity-0 translate-y-7"
      : variant === "scale-settle"
        ? exitDirection === "above"
          ? "opacity-0 -translate-y-4 scale-[1.035]"
          : "opacity-0 translate-y-4 scale-[1.035]"
        : variant === "slide-left"
          ? "opacity-0 -translate-x-7"
          : variant === "slide-right"
            ? "opacity-0 translate-x-7"
            : "opacity-0";

  const visibleClass = "opacity-100 translate-y-0 translate-x-0 scale-100";

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: visible ? `${delayMs}ms` : "0ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-all duration-700 will-change-transform ${
        visible ? visibleClass : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Smooth scroll-linked parallax wrapper (moves organically on both scroll up & down).
 */
export function ScrollParallax({
  children,
  speed = 24,
  className = "",
}: {
  children: React.ReactNode;
  /** Max pixel shift in either direction (positive moves opposite scroll, negative follows scroll) */
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Normalized position: -1 (top out) .. 0 (center) .. +1 (bottom out)
      const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1, Math.min(1, centerOffset));
      const translateY = clamped * speed;
      el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Smooth count-up animation for editorial stats (e.g. "20k", "85+").
 * Re-triggers smoothly if scrolled away and back into view.
 */
export function AnimatedCounter({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const match = value.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const target = Number(match[1]);
    const suffix = match[2] || "";
    const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(value);
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          cancelAnimationFrame(rafId);
          const duration = 950;
          const startTime = performance.now();

          const tick = (now: number) => {
            const progress = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - progress, 4);
            const current = target * eased;
            setDisplay(
              `${decimals > 0 ? current.toFixed(decimals) : Math.round(current)}${suffix}`
            );
            if (progress < 1) {
              rafId = requestAnimationFrame(tick);
            } else {
              setDisplay(value);
            }
          };

          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/**
 * Editorial reading progress bar pinned at the very top of Article Page.
 */
export function ReadingProgressBar({ color = "#355143" }: { color?: string }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      setProgress(maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <div
        style={{
          width: `${progress}%`,
          backgroundColor: color,
          transition: "width 80ms linear",
        }}
        className="h-full"
      />
    </div>
  );
}
