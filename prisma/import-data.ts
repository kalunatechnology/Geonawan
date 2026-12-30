import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const jsonPath = path.join(process.cwd(), "prisma", "data-export.json");
  if (!fs.existsSync(jsonPath)) {
    console.error(
      `File ${jsonPath} tidak ditemukan. Jalankan 'npm run db:export' di lokal terlebih dahulu.`
    );
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  console.log(`Mengimpor data export (${raw.exportedAt}) ke DATABASE_URL aktif...`);

  if (raw.departments?.length) {
    await prisma.department.createMany({ data: raw.departments, skipDuplicates: true });
  }
  if (raw.users?.length) {
    await prisma.user.createMany({ data: raw.users, skipDuplicates: true });
  }
  if (raw.categories?.length) {
    // Insert parent categories first, then subcategories
    const parents = raw.categories.filter((c: { parentId?: string | null }) => !c.parentId);
    const children = raw.categories.filter((c: { parentId?: string | null }) => Boolean(c.parentId));
    if (parents.length) await prisma.category.createMany({ data: parents, skipDuplicates: true });
    if (children.length) await prisma.category.createMany({ data: children, skipDuplicates: true });
  }
  if (raw.tags?.length) {
    await prisma.tag.createMany({ data: raw.tags, skipDuplicates: true });
  }
  if (raw.mediaAssets?.length) {
    await prisma.mediaAsset.createMany({ data: raw.mediaAssets, skipDuplicates: true });
  }
  if (raw.mediaVariants?.length) {
    await prisma.mediaVariant.createMany({ data: raw.mediaVariants, skipDuplicates: true });
  }
  if (raw.mediaMetadata?.length) {
    await prisma.mediaMetadata.createMany({ data: raw.mediaMetadata, skipDuplicates: true });
  }
  if (raw.articles?.length) {
    await prisma.article.createMany({ data: raw.articles, skipDuplicates: true });
  }
  if (raw.articleCategories?.length) {
    await prisma.articleCategory.createMany({ data: raw.articleCategories, skipDuplicates: true });
  }
  if (raw.articleTags?.length) {
    await prisma.articleTag.createMany({ data: raw.articleTags, skipDuplicates: true });
  }
  if (raw.articleRevisions?.length) {
    await prisma.articleRevision.createMany({ data: raw.articleRevisions, skipDuplicates: true });
  }
  if (raw.mediaUsages?.length) {
    await prisma.mediaUsage.createMany({ data: raw.mediaUsages, skipDuplicates: true });
  }
  if (raw.works?.length) {
    await prisma.work.createMany({ data: raw.works, skipDuplicates: true });
  }
  if (raw.lifeTimelines?.length) {
    await prisma.lifeTimeline.createMany({ data: raw.lifeTimelines, skipDuplicates: true });
  }
  if (raw.principleItems?.length) {
    await prisma.principleItem.createMany({ data: raw.principleItems, skipDuplicates: true });
  }
  if (raw.siteConfigs?.length) {
    for (const sc of raw.siteConfigs) {
      await prisma.siteConfig.upsert({
        where: { key: sc.key },
        update: { valueJson: sc.valueJson },
        create: sc,
      });
    }
  }

  console.log("Import data selesai dengan aman!");
}

main()
  .catch((err) => {
    console.error("Gagal import database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
