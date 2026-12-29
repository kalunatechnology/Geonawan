import path from "path";

export const MAX_UPLOAD_BYTES = Number(process.env.MEDIA_MAX_UPLOAD_BYTES || 15 * 1024 * 1024); // 15 MB
export const MAX_IMAGE_WIDTH = Number(process.env.MEDIA_MAX_IMAGE_WIDTH || 8000);
export const MAX_IMAGE_HEIGHT = Number(process.env.MEDIA_MAX_IMAGE_HEIGHT || 8000);

export interface DetectedFileType {
  mimeType: string;
  extension: string;
  isImage: boolean;
  isRasterImage: boolean;
  isSvg: boolean;
  isDocument: boolean;
}

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "avif",
  "svg",
  "pdf",
]);

/**
 * Inspects file magic bytes to determine real MIME type and prevent MIME spoofing.
 */
export function detectMimeFromMagicBytes(
  buffer: Buffer,
  originalFilename: string
): DetectedFileType | null {
  if (buffer.length < 4) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return {
      mimeType: "image/jpeg",
      extension: "jpg",
      isImage: true,
      isRasterImage: true,
      isSvg: false,
      isDocument: false,
    };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return {
      mimeType: "image/png",
      extension: "png",
      isImage: true,
      isRasterImage: true,
      isSvg: false,
      isDocument: false,
    };
  }

  // GIF: 47 49 46 38
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return {
      mimeType: "image/gif",
      extension: "gif",
      isImage: true,
      isRasterImage: true,
      isSvg: false,
      isDocument: false,
    };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return {
      mimeType: "image/webp",
      extension: "webp",
      isImage: true,
      isRasterImage: true,
      isSvg: false,
      isDocument: false,
    };
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (buffer.length >= 12 && buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return {
        mimeType: "image/avif",
        extension: "avif",
        isImage: true,
        isRasterImage: true,
        isSvg: false,
        isDocument: false,
      };
    }
  }

  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return {
      mimeType: "application/pdf",
      extension: "pdf",
      isImage: false,
      isRasterImage: false,
      isSvg: false,
      isDocument: true,
    };
  }

  // SVG: XML/text check combined with .svg extension
  const ext = path.extname(originalFilename).replace(/^\./, "").toLowerCase();
  if (ext === "svg") {
    const head = buffer.subarray(0, 1024).toString("utf8").trimStart();
    if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) {
      return {
        mimeType: "image/svg+xml",
        extension: "svg",
        isImage: true,
        isRasterImage: false,
        isSvg: true,
        isDocument: false,
      };
    }
  }

  return null;
}

export function validateExtension(originalFilename: string): boolean {
  const ext = path.extname(originalFilename).replace(/^\./, "").toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext);
}

/**
 * Sanitizes SVG markup to strip scripts, event handlers, foreignObject, and unsafe URIs.
 * Returns null if the SVG appears malicious or malformed.
 */
export function sanitizeSvgBuffer(buffer: Buffer): { safe: boolean; sanitized: Buffer; reason?: string } {
  const raw = buffer.toString("utf8");

  // Reject null bytes or suspicious binary payloads
  if (raw.includes("\0")) {
    return { safe: false, sanitized: buffer, reason: "SVG contains null bytes" };
  }

  // Reject dangerous tags outright
  const forbiddenTagPattern = /<(script|foreignObject|iframe|object|embed|applet|meta|link)\b/i;
  if (forbiddenTagPattern.test(raw)) {
    return { safe: false, sanitized: buffer, reason: "SVG contains forbidden active tags" };
  }

  // Strip inline event handlers (onload=, onclick=, onerror=, etc.) and javascript:/data: URIs
  let cleaned = raw
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:href|xlink:href)\s*=\s*(?:"\s*(?:javascript|data:text\/html)[^"]*"|'\s*(?:javascript|data:text\/html)[^']*')/gi, "");

  // Ensure root <svg> exists
  if (!/<svg[\s>]/i.test(cleaned)) {
    return { safe: false, sanitized: buffer, reason: "Missing <svg> root element" };
  }

  cleaned = cleaned.trim();
  return { safe: true, sanitized: Buffer.from(cleaned, "utf8") };
}
