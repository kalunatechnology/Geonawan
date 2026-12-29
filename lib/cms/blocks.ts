import { z } from "zod";

export const headingBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("heading"),
  level: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  text: z.string(),
});

export const paragraphBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("paragraph"),
  /** Supports inline markdown: **bold**, *italic*, [link](url) */
  text: z.string(),
});

export const listBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("list"),
  style: z.enum(["ordered", "unordered"]),
  items: z.array(z.string()),
});

export const quoteBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("quote"),
  text: z.string(),
  attribution: z.string().optional(),
});

export const imageBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("image"),
  mediaId: z.string().min(1),
  caption: z.string().optional(),
  altText: z.string().optional(),
});

export const galleryBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("gallery"),
  items: z.array(
    z.object({
      mediaId: z.string().min(1),
      caption: z.string().optional(),
    })
  ),
  columns: z.union([z.literal(2), z.literal(3)]).optional(),
});

export const embedBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("embed"),
  url: z.string().url(),
  caption: z.string().optional(),
});

export const contentBlockSchema = z.discriminatedUnion("type", [
  headingBlockSchema,
  paragraphBlockSchema,
  listBlockSchema,
  quoteBlockSchema,
  imageBlockSchema,
  galleryBlockSchema,
  embedBlockSchema,
]);

export const contentBlocksArraySchema = z.array(contentBlockSchema);

export type ContentBlock = z.infer<typeof contentBlockSchema>;

export function extractMediaIdsFromBlocks(blocks: ContentBlock[]): {
  inlineMediaIds: string[];
  galleryMediaIds: string[];
} {
  const inlineSet = new Set<string>();
  const gallerySet = new Set<string>();

  for (const block of blocks) {
    if (block.type === "image" && block.mediaId) {
      inlineSet.add(block.mediaId);
    } else if (block.type === "gallery") {
      for (const item of block.items) {
        if (item.mediaId) gallerySet.add(item.mediaId);
      }
    }
  }

  return {
    inlineMediaIds: Array.from(inlineSet),
    galleryMediaIds: Array.from(gallerySet),
  };
}

export function extractPlainTextFromBlocks(blocks: ContentBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === "heading" || block.type === "paragraph" || block.type === "quote") {
      parts.push(block.text);
    } else if (block.type === "list") {
      parts.push(block.items.join(" "));
    } else if (block.type === "image" && block.caption) {
      parts.push(block.caption);
    }
  }
  return parts.join("\n").trim();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
