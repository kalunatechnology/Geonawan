import type { VariantName } from "@prisma/client";

export interface VariantPreset {
  name: VariantName;
  maxWidth: number;
  quality: number;
  purpose: string;
  minSourceWidth?: number;
}

export const WEBP_VARIANT_PRESETS: VariantPreset[] = [
  {
    name: "THUMBNAIL",
    maxWidth: 150,
    quality: 80,
    purpose: "Media Library grid & previews",
  },
  {
    name: "SMALL",
    maxWidth: 320,
    quality: 82,
    purpose: "Mobile viewport",
  },
  {
    name: "MEDIUM",
    maxWidth: 640,
    quality: 84,
    purpose: "Article inline content",
  },
  {
    name: "LARGE",
    maxWidth: 1200,
    quality: 86,
    purpose: "Featured image & desktop article",
  },
  {
    name: "XLARGE",
    maxWidth: 1920,
    quality: 86,
    purpose: "Hero / full-bleed LCP banner",
    minSourceWidth: 1400,
  },
];

export const RASTER_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
