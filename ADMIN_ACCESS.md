# Panduan Akses Admin CMS — Goenawan Permadi

## 1. Login Panel Admin

| Keterangan | Nilai |
|---|---|
| **URL Login** | `http://localhost:3000/admin/login` |
| **URL Dashboard** | `http://localhost:3000/admin` |
| **Email Admin** | `admin@goenawanermadi.com` |
| **Password** | `Admin123!` |
| **Role** | `ADMIN` |

> **Catatan Keamanan**: Kredensial di atas adalah akun bawaan untuk pengembangan lokal (berasal dari `prisma/seed.ts`). Pastikan mengganti password sebelum website dipublikasikan ke server produksi.

---

## 2. Daftar Menu CMS Admin

- **Dashboard**: `http://localhost:3000/admin`
- **Artikel & Blog**: `http://localhost:3000/admin/articles` (buat artikel baru di `/admin/articles/new`, mendukung pilihan jenis `ARTICLE` vs `BLOG`, `Populer`, `Waktu Baca`, dan `Kutipan [1]`)
- **Karya & Buku**: `http://localhost:3000/admin/works`
- **Perjalanan Hidup (Timeline About)**: `http://localhost:3000/admin/timeline`
- **Prinsipil**: `http://localhost:3000/admin/principles`
- **Kategori & Tag**: `http://localhost:3000/admin/taxonomy`
- **Media Library (Auto-WebP)**: `http://localhost:3000/admin/media`
- **Reconciliation & Maintenance**: `http://localhost:3000/admin/maintenance`

---

## 3. Jika Login Gagal / Akun Belum Ada

Jalankan perintah berikut di PowerShell pada folder proyek untuk memastikan database sudah termigrasi dan akun Admin sudah terbuat:

```powershell
npx prisma migrate dev
npx prisma db seed
npm run dev
```
