# Arsitektur CMS & Centralized Media Management (`goenawanermadi`)

## 1. Ringkasan Arsitektur

Proyek ini memisahkan **Content Management System (CMS)** dan **Centralized Media Management** menjadi dua subsystem independen dengan integritas referensial penuh di **MySQL (Prisma ORM)** dan penyimpanan fisik pada **Local Filesystem Storage** melalui abstraksi `StorageProvider`.

```mermaid
flowchart LR
    UI["Admin CMS & Media Library UI (Next.js App Router)"] --> API["Next.js Route Handlers (/api/cms/*, /api/media/*)"]
    API --> Auth["JWT Session & RBAC (lib/auth/session.ts)"]
    API --> DB["MySQL via Prisma ORM"]
    API --> Storage["MediaStorageService -> LocalStorageProvider"]
    API --> Queue["Media Queue (BullMQ + Redis / Async Fallback)"]
    Queue --> Worker["Sharp WebP Worker (workers/media-worker.ts)"]
    Worker --> Storage
    Worker --> DB
    Reconcile["Reconciliation Worker (workers/reconcile-worker.ts)"] --> DB
    Reconcile --> Storage
```

---

## 2. Database ERD (MySQL)

```mermaid
erDiagram
    users ||--o{ articles : authors
    users ||--o{ media_assets : uploads
    articles ||--o{ article_categories : has
    categories ||--o{ article_categories : categorizes
    categories ||--o{ categories : parent_of
    articles ||--o{ article_tags : has
    tags ||--o{ article_tags : tags
    media_assets ||--o{ media_variants : generates
    media_assets ||--|| media_metadata : describes
    media_assets ||--o{ media_usages : referenced_by
    media_assets ||--o{ media_processing_jobs : processed_by
    media_assets ||--o{ media_revisions : versioned_by
    media_assets ||--o{ media_audit_logs : audited_by
```

---

## 3. Struktur Folder Storage Lokal

Dikonfigurasi melalui `MEDIA_STORAGE_ROOT` (default `./media-storage`, direkomendasikan di luar direktori deploy source code pada server produksi):

```text
media-storage/
├── originals/YYYY/MM/media_{ULID}.{ext}
├── derivatives/YYYY/MM/media_{ULID}/v{version}/
│   ├── thumbnail.webp   (max 150px)
│   ├── small.webp       (max 320px)
│   ├── medium.webp      (max 640px)
│   ├── large.webp       (max 1200px)
│   └── xlarge.webp      (max 1920px, jika sumber >= 1400px)
├── documents/YYYY/MM/doc_{ULID}.{ext}
├── quarantine/
└── temp/
```

---

## 4. Workflow Upload & Konversi Otomatis WebP

1. Pengguna mengunggah 1 atau banyak file melalui `/api/media` (rate-limited + RBAC `UPLOAD_MEDIA`).
2. `lib/media/security.ts` memeriksa ekstensi, batas ukuran (`MEDIA_MAX_UPLOAD_BYTES`), dan **magic bytes** file. File mencurigakan atau SVG berbahaya dipindahkan ke `quarantine/`.
3. SVG yang valid disanitasi dari `<script>`, `on*` event handlers, `<foreignObject>`, dan URI `javascript:`.
4. Checksum **SHA-256** dihitung. Jika file identik sudah ada (`READY`/`PROCESSING`), aset lama dikembalikan (`deduplicated: true`) untuk mencegah duplikasi fisik.
5. File disimpan sementara di `temp/`, dipindahkan ke `originals/` (atau `documents/` untuk PDF privat), lalu `temp/` dibersihkan.
6. Record `media_assets` (`PROCESSING`), `media_metadata`, dan `media_processing_jobs` (`QUEUED`) dibuat dalam transaksi MySQL.
7. Job dikirim ke `BullMQ` (jika `REDIS_URL` aktif) atau async in-process worker.
8. `Sharp` mengonversi gambar raster ke **WebP** untuk seluruh preset ukuran dan mengubah status menjadi `READY`.

---

## 5. Workflow Penghapusan Aman (Safe Deletion)

1. Saat artikel dibuat/diperbarui/dihapus, `syncArticleMediaUsages()` menyinkronkan tabel `media_usages` secara atomik.
2. Menghapus artikel **tidak** menghapus file media; hanya menghapus baris `media_usages` artikel tersebut.
3. Permintaan `DELETE /api/media/{id}` memeriksa `media_usages`. Jika masih digunakan oleh artikel mana pun, backend menolak dengan `409 Conflict` beserta daftar artikel terkait.
4. Jika tidak digunakan, status media berubah menjadi `PENDING_DELETE` dengan masa tenggang **30 hari** (`deleteAfterAt`).
5. Selama masa tenggang, media dapat dipulihkan via `POST /api/media/{id}/restore`.
6. Penghapusan fisik permanen hanya dijalankan oleh `Reconciliation Worker` (`--purge`) setelah masa tenggang berakhir dan pengecekan ulang `media_usages === 0`.

---

## 6. Daftar Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| `POST` | `/api/auth/login` | Login JWT HTTP-only cookie |
| `POST` | `/api/auth/logout` | Logout |
| `GET` | `/api/auth/me` | Profil user aktif |
| `GET` | `/api/media` | List media (search, filter tipe/status/tanggal, pagination) |
| `POST` | `/api/media` | Upload single/bulk + auto WebP |
| `GET` | `/api/media/[id]` | Detail media, variants, revisions, dan usages |
| `PATCH` | `/api/media/[id]` | Update metadata atau archive/unarchive |
| `DELETE` | `/api/media/[id]` | Safe delete (cek relasi -> `PENDING_DELETE`) |
| `POST` | `/api/media/[id]/replace` | Ganti file media (buat versi baru `v2`, `v3`, ...) |
| `POST` | `/api/media/[id]/restore` | Pulihkan media dari `PENDING_DELETE` |
| `GET` | `/api/media/[id]/file` | Akses file original / dokumen privat (RBAC) |
| `GET` | `/media/[id]/v[N]/[variant].webp` | Pengiriman WebP berversi (`Cache-Control: immutable`) |
| `POST` | `/api/media/reconcile` | Audit konsistensi DB vs filesystem |
| `GET/POST` | `/api/cms/articles` | List & buat artikel |
| `GET/PATCH/DELETE` | `/api/cms/articles/[id]` | Detail, update, & hapus artikel |
| `POST` | `/api/cms/articles/[id]/publish` | Publish, unpublish, schedule, archive |
| `GET/POST` | `/api/cms/categories` | Kelola kategori & subkategori |
| `GET/POST` | `/api/cms/tags` | Kelola tag |

---

## 7. Prosedur Backup, Restore & Maintenance

- **Backup**: Jadwalkan snapshot harian untuk:
  1. Database MySQL (`mysqldump --single-transaction goenawanermadi_cms > backup.sql`).
  2. Direktori `MEDIA_STORAGE_ROOT` (`originals/`, `derivatives/`, `documents/`).
- **Restore**: Pulihkan database MySQL terlebih dahulu, kemudian salin kembali direktori `MEDIA_STORAGE_ROOT`, lalu jalankan `npm run worker:reconcile` untuk memverifikasi integritas checksum dan variant.
- **Maintenance Berkala**: Jalankan `npm run worker:reconcile -- --purge` melalui cron server untuk mendeteksi orphan file dan membersihkan media `PENDING_DELETE` yang melewati 30 hari.
