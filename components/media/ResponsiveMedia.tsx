"use client";

import React, { useState } from "react";

export interface MediaVariantDTO {
  variantName: string;
  format: string;
  width: number;
  height: number;
}

export interface ResponsiveMediaProps {
  mediaId: string;
  version: number;
  mimeType: string;
  width?: number | null;
  height?: number | null;
  alt: string;
  variants?: MediaVariantDTO[];
  sizes?: string;
  className?: string;
  priority?: boolean;
}

const VARIANT_WIDTHS: Record<string, number> = {
  THUMBNAIL: 150,
  SMALL: 320,
  MEDIUM: 640,
  LARGE: 1200,
  XLARGE: 1920,
};

function resolveStaticSeedImage(mediaId: string): string | null {
  if (mediaId.startsWith("seed_editorial_")) {
    const num = mediaId.replace("seed_editorial_", "");
    return `/images/editorial/editorial-${num}.webp`;
  }
  return null;
}

export default function ResponsiveMedia({
  mediaId,
  version,
  mimeType,
  width,
  height,
  alt,
  variants = [],
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px",
  className = "",
  priority = false,
}: ResponsiveMediaProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <img
        src="/images/image-not-found.svg"
        alt={alt || "Gambar tidak ditemukan"}
        className={className}
      />
    );
  }

  const staticSeedSrc = resolveStaticSeedImage(mediaId);
  if (staticSeedSrc) {
    return (
      <img
        src={staticSeedSrc}
        alt={alt}
        width={width ?? undefined}
        height={height ?? undefined}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  if (mimeType === "image/svg+xml") {
    return (
      <img
        src={`/api/media/${mediaId}/file`}
        alt={alt}
        width={width ?? undefined}
        height={height ?? undefined}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  const readyVariants = variants
    .filter((v) => v.format === "webp")
    .sort(
      (a, b) =>
        (VARIANT_WIDTHS[a.variantName] ?? 0) -
        (VARIANT_WIDTHS[b.variantName] ?? 0)
    );

  const srcSet = readyVariants
    .map(
      (v) =>
        `/media/${mediaId}/v${version}/${v.variantName.toLowerCase()}.webp ${v.width}w`
    )
    .join(", ");

  const fallbackVariant =
    readyVariants.find((v) => v.variantName === "LARGE") ??
    readyVariants.find((v) => v.variantName === "MEDIUM") ??
    readyVariants[readyVariants.length - 1];

  const src = fallbackVariant
    ? `/media/${mediaId}/v${version}/${fallbackVariant.variantName.toLowerCase()}.webp`
    : `/api/media/${mediaId}/file`;

  return (
    <img
      src={src}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={width ?? fallbackVariant?.width ?? undefined}
      height={height ?? fallbackVariant?.height ?? undefined}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
