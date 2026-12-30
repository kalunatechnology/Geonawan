-- Export Database Goenawan Permadi CMS
-- Tanggal Export: 2026-12-30T03:46:11.697Z
SET FOREIGN_KEY_CHECKS = 0;

-- Data untuk tabel users (1 baris)
INSERT IGNORE INTO `users` (`id`, `email`, `name`, `job_title`, `department_id`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES ('cmy8fvgc80000d7242angt5gp', 'admin@goenawanermadi.com', 'Goenawan Permadi', NULL, NULL, '$2b$12$HYDVYNeXPg5Hv.YMdjJPF.4cw5daRlosAYvsKqRpvBiT168b/Jso.', 'ADMIN', 1, '2026-12-29 08:23:20', '2026-12-29 08:23:20');

SET FOREIGN_KEY_CHECKS = 1;