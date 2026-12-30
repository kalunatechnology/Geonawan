import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const dbUrl = (process.env.DATABASE_URL || "").trim();

if (
  !dbUrl ||
  dbUrl.includes("USER:PASSWORD") ||
  dbUrl.includes("HOST:PORT") ||
  dbUrl.includes("NAMA_DB")
) {
  console.log(
    "[deploy-sync] DATABASE_URL belum dikonfigurasi ke database nyata. Melewati sinkronisasi tabel saat build."
  );
  process.exit(0);
}

try {
  console.log("[deploy-sync] Menyinkronkan schema Prisma ke database target...");
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });

  const exportJson = path.join(process.cwd(), "prisma", "data-export.json");
  if (fs.existsSync(exportJson)) {
    console.log("[deploy-sync] Mengimpor data dari prisma/data-export.json...");
    execSync("npx tsx prisma/import-data.ts", { stdio: "inherit" });
  }

  console.log("[deploy-sync] Memastikan akun Admin tersedia (prisma/seed.ts)...");
  execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });

  console.log("[deploy-sync] Sinkronisasi database selesai!");
} catch (err) {
  console.warn(
    "[deploy-sync] Peringatan: Sinkronisasi database saat build gagal (cek DATABASE_URL atau akses jaringan DB):",
    err instanceof Error ? err.message : err
  );
  // Jangan menggagalkan next build jika DB hanya bisa diakses saat runtime
}
