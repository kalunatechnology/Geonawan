import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function escapeSqlValue(val: unknown): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "boolean") return val ? "1" : "0";
  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "NULL";
  if (val instanceof Date) {
    return `'${val.toISOString().slice(0, 19).replace("T", " ")}'`;
  }
  const str = typeof val === "object" ? JSON.stringify(val) : String(val);
  return `'${str
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")}'`;
}

function buildInsertStatements(
  tableName: string,
  rows: Record<string, unknown>[],
  columnMap: Record<string, string>
): string[] {
  if (rows.length === 0) return [];
  const keys = Object.keys(columnMap);
  const colsSql = keys.map((k) => `\`${columnMap[k]}\``).join(", ");
  const lines: string[] = [`-- Data untuk tabel ${tableName} (${rows.length} baris)`];

  for (const row of rows) {
    const valsSql = keys.map((k) => escapeSqlValue(row[k])).join(", ");
    lines.push(
      `INSERT IGNORE INTO \`${tableName}\` (${colsSql}) VALUES (${valsSql});`
    );
  }
  lines.push("");
  return lines;
}

async function main() {
  console.log("Membaca seluruh data dari MySQL lokal...");

  const data = {
    exportedAt: new Date().toISOString(),
    departments: await prisma.department.findMany(),
    users: await prisma.user.findMany(),
    categories: await prisma.category.findMany(),
    tags: await prisma.tag.findMany(),
    mediaAssets: await prisma.mediaAsset.findMany(),
    mediaVariants: await prisma.mediaVariant.findMany(),
    mediaMetadata: await prisma.mediaMetadata.findMany(),
    articles: await prisma.article.findMany(),
    articleCategories: await prisma.articleCategory.findMany(),
    articleTags: await prisma.articleTag.findMany(),
    articleRevisions: await prisma.articleRevision.findMany(),
    mediaUsages: await prisma.mediaUsage.findMany(),
    works: await prisma.work.findMany(),
    lifeTimelines: await prisma.lifeTimeline.findMany(),
    principleItems: await prisma.principleItem.findMany(),
    siteConfigs: await prisma.siteConfig.findMany(),
  };

  const jsonOut = path.join(process.cwd(), "prisma", "data-export.json");
  fs.writeFileSync(jsonOut, JSON.stringify(data, null, 2), "utf8");

  const sqlLines: string[] = [
    `-- Export Database Goenawan Permadi CMS`,
    `-- Tanggal Export: ${data.exportedAt}`,
    `SET FOREIGN_KEY_CHECKS = 0;`,
    "",
    ...buildInsertStatements("departments", data.departments, {
      id: "id",
      code: "code",
      name: "name",
      description: "description",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("users", data.users, {
      id: "id",
      email: "email",
      name: "name",
      jobTitle: "job_title",
      departmentId: "department_id",
      passwordHash: "password_hash",
      role: "role",
      isActive: "is_active",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("categories", data.categories, {
      id: "id",
      name: "name",
      slug: "slug",
      description: "description",
      parentId: "parent_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("tags", data.tags, {
      id: "id",
      name: "name",
      slug: "slug",
      description: "description",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("media_assets", data.mediaAssets, {
      id: "id",
      originalName: "original_name",
      storageKey: "storage_key",
      mimeType: "mime_type",
      fileSize: "file_size",
      checksumSha256: "checksum_sha256",
      width: "width",
      height: "height",
      visibility: "visibility",
      status: "status",
      version: "version",
      deleteAfterAt: "delete_after_at",
      deletedAt: "deleted_at",
      createdById: "created_by",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("media_variants", data.mediaVariants, {
      id: "id",
      mediaId: "media_id",
      variantName: "variant_name",
      format: "format",
      storageKey: "storage_key",
      width: "width",
      height: "height",
      fileSize: "file_size",
      status: "status",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("media_metadata", data.mediaMetadata, {
      id: "id",
      mediaId: "media_id",
      altText: "alt_text",
      title: "title",
      caption: "caption",
      description: "description",
      copyright: "copyright",
      credit: "credit",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("articles", data.articles, {
      id: "id",
      title: "title",
      slug: "slug",
      excerpt: "excerpt",
      contentJson: "content_json",
      contentText: "content_text",
      footnotesJson: "footnotes_json",
      kind: "kind",
      isPopular: "is_popular",
      readingTime: "reading_time",
      status: "status",
      publishedAt: "published_at",
      scheduledAt: "scheduled_at",
      authorId: "author_id",
      reviewerId: "reviewer_id",
      departmentId: "department_id",
      featuredMediaId: "featured_media_id",
      ogMediaId: "og_media_id",
      metaTitle: "meta_title",
      metaDescription: "meta_description",
      canonicalUrl: "canonical_url",
      ogTitle: "og_title",
      ogDescription: "og_description",
      structuredDataJson: "structured_data_json",
      viewCount: "view_count",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("article_categories", data.articleCategories, {
      articleId: "article_id",
      categoryId: "category_id",
    }),
    ...buildInsertStatements("article_tags", data.articleTags, {
      articleId: "article_id",
      tagId: "tag_id",
    }),
    ...buildInsertStatements("article_revisions", data.articleRevisions, {
      id: "id",
      articleId: "article_id",
      version: "version",
      title: "title",
      excerpt: "excerpt",
      contentJson: "content_json",
      status: "status",
      changeNote: "change_note",
      changedById: "changed_by",
      createdAt: "created_at",
    }),
    ...buildInsertStatements("media_usages", data.mediaUsages, {
      id: "id",
      mediaId: "media_id",
      contentId: "content_id",
      contentType: "content_type",
      usageType: "usage_type",
      createdAt: "created_at",
    }),
    ...buildInsertStatements("works", data.works, {
      id: "id",
      title: "title",
      slug: "slug",
      year: "year",
      category: "category",
      summary: "summary",
      ratingLabel: "rating_label",
      externalUrl: "external_url",
      isPrimary: "is_primary",
      sortOrder: "sort_order",
      status: "status",
      coverMediaId: "cover_media_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("life_timelines", data.lifeTimelines, {
      id: "id",
      year: "year",
      label: "label",
      description: "description",
      sortOrder: "sort_order",
      mediaId: "media_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("principle_items", data.principleItems, {
      id: "id",
      title: "title",
      summary: "summary",
      showOnAbout: "show_on_about",
      sortOrder: "sort_order",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }),
    ...buildInsertStatements("site_configs", data.siteConfigs, {
      id: "id",
      key: "key",
      valueJson: "value_json",
      updatedById: "updated_by",
      updatedAt: "updated_at",
    }),
    `SET FOREIGN_KEY_CHECKS = 1;`,
  ];

  const sqlOut = path.join(process.cwd(), "prisma", "data-export.sql");
  fs.writeFileSync(sqlOut, sqlLines.join("\n"), "utf8");

  console.log("Export selesai!");
  console.log(`- JSON: ${jsonOut}`);
  console.log(`- SQL : ${sqlOut}`);
  console.log(
    `Ringkasan: ${data.users.length} users, ${data.articles.length} articles, ${data.works.length} works, ${data.mediaAssets.length} media.`
  );
}

main()
  .catch((err) => {
    console.error("Gagal export database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
