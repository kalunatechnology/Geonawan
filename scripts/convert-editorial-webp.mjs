import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE_IMAGES = [
  {
    src: "C:/Users/LENOVO/.gemini/antigravity/brain/d911b063-d9af-494b-a87d-c6b9df447e5a/indonesian_journalist_desk_1798603725093.jpg",
    out: "editorial-1.webp",
    label: "Meja Kerja Jurnalis & Catatan Pagi",
  },
  {
    src: "C:/Users/LENOVO/.gemini/antigravity/brain/d911b063-d9af-494b-a87d-c6b9df447e5a/indonesian_cultural_seminar_editorial_1798603669345.jpg",
    out: "editorial-2.webp",
    label: "Forum Diskusi & Kepemimpinan Publik",
  },
  {
    src: "C:/Users/LENOVO/.gemini/antigravity/brain/d911b063-d9af-494b-a87d-c6b9df447e5a/editorial_indonesian_monographs_1798603668826.jpg",
    out: "editorial-3.webp",
    label: "Tumpukan Buku & Monograf Karya",
  },
  {
    src: "C:/Users/LENOVO/.gemini/antigravity/brain/d911b063-d9af-494b-a87d-c6b9df447e5a/kota_lama_semarang_morning_1798603668197.jpg",
    out: "editorial-4.webp",
    label: "Kota Lama Semarang di Pagi Hari",
  },
  {
    src: "C:/Users/LENOVO/.gemini/antigravity/brain/d911b063-d9af-494b-a87d-c6b9df447e5a/editorial_lantern_waves_banner_1798603675036.jpg",
    out: "editorial-5.webp",
    label: "Ilustrasi Lentera di Atas Ombak Malam",
  },
  {
    src: "C:/Users/LENOVO/.gemini/antigravity/brain/d911b063-d9af-494b-a87d-c6b9df447e5a/indonesian_library_reading_room_1798603730547.jpg",
    out: "editorial-6.webp",
    label: "Perpustakaan & Ruang Baca Kayu Jati",
  },
];

async function main() {
  const outDir = path.join(process.cwd(), "public", "images", "editorial");
  await fs.mkdir(outDir, { recursive: true });

  for (const item of SOURCE_IMAGES) {
    const dest = path.join(outDir, item.out);
    const info = await sharp(item.src)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 86, effort: 5 })
      .toFile(dest);

    console.log(
      `[OK] ${item.out} (${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} KB) — ${item.label}`
    );
  }

  console.log(`\nSelesai! 6 gambar editorial WebP tersimpan di: ${outDir}`);
}

main().catch((err) => {
  console.error("[ERROR] Gagal mengonversi gambar editorial:", err);
  process.exit(1);
});
