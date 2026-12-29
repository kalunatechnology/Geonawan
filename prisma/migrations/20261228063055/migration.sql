-- AlterTable
ALTER TABLE `articles` ADD COLUMN `footnotes_json` JSON NULL,
    ADD COLUMN `is_popular` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `kind` ENUM('ARTICLE', 'BLOG') NOT NULL DEFAULT 'ARTICLE',
    ADD COLUMN `reading_time` INTEGER NOT NULL DEFAULT 5;

-- AlterTable
ALTER TABLE `media_usages` MODIFY `content_type` ENUM('ARTICLE', 'PAGE', 'CATEGORY', 'USER', 'WORK', 'TIMELINE') NOT NULL;

-- CreateTable
CREATE TABLE `works` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `year` VARCHAR(20) NOT NULL DEFAULT '2020',
    `category` VARCHAR(80) NOT NULL DEFAULT 'BUKU',
    `summary` TEXT NULL,
    `rating_label` VARCHAR(120) NULL DEFAULT '4.8 di Google Books',
    `external_url` VARCHAR(500) NULL,
    `is_primary` BOOLEAN NOT NULL DEFAULT false,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'PUBLISHED',
    `cover_media_id` VARCHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `works_slug_key`(`slug`),
    INDEX `works_status_sort_order_idx`(`status`, `sort_order`),
    INDEX `works_cover_media_id_idx`(`cover_media_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `life_timelines` (
    `id` VARCHAR(191) NOT NULL,
    `year` VARCHAR(32) NOT NULL,
    `label` VARCHAR(160) NOT NULL,
    `description` TEXT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `media_id` VARCHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `life_timelines_sort_order_idx`(`sort_order`),
    INDEX `life_timelines_media_id_idx`(`media_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `principle_items` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(180) NOT NULL,
    `summary` TEXT NOT NULL,
    `show_on_about` BOOLEAN NOT NULL DEFAULT false,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `principle_items_sort_order_idx`(`sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `articles_kind_status_published_at_idx` ON `articles`(`kind`, `status`, `published_at`);

-- CreateIndex
CREATE INDEX `articles_is_popular_status_idx` ON `articles`(`is_popular`, `status`);

-- AddForeignKey
ALTER TABLE `works` ADD CONSTRAINT `works_cover_media_id_fkey` FOREIGN KEY (`cover_media_id`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `life_timelines` ADD CONSTRAINT `life_timelines_media_id_fkey` FOREIGN KEY (`media_id`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
