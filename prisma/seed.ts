import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function sha256Hex(seed: string) {
  return crypto.createHash("sha256").update(seed).digest("hex");
}

function makeParagraph(id: string, text: string) {
  return { id, type: "paragraph", text };
}

function makeHeading(id: string, level: 2 | 3, text: string) {
  return { id, type: "heading", level, text };
}

function makeQuote(id: string, text: string, attribution?: string) {
  return { id, type: "quote", text, attribution };
}

function makeList(id: string, style: "ordered" | "unordered", items: string[]) {
  return { id, type: "list", style, items };
}

async function main() {
  console.log("[seed] Memulai pengisian database Goenawan Permadi CMS...");

  // --------------------------------------------------------------------------
  // 1. ERP DEPARTMENTS
  // --------------------------------------------------------------------------
  const departmentsData = [
    {
      code: "RED",
      name: "Redaksi & Editorial",
      description:
        "Divisi penulisan, penyuntingan naskah, kurasi esai, dan publikasi artikel utama.",
    },
    {
      code: "MED",
      name: "Konsultansi Media & Komunikasi",
      description:
        "Divisi strategi komunikasi publik, literasi media, dan forum diskusi lintas sektor.",
    },
    {
      code: "PUB",
      name: "Penerbitan & Arsip Karya",
      description:
        "Divisi pengelolaan buku, monograf, arsip sejarah, dan pustaka digital.",
    },
  ];

  const departments: Record<string, string> = {};
  for (const d of departmentsData) {
    const row = await prisma.department.upsert({
      where: { code: d.code },
      update: { name: d.name, description: d.description },
      create: d,
    });
    departments[d.code] = row.id;
  }

  // --------------------------------------------------------------------------
  // 2. USERS (ADMIN + EDITOR)
  // --------------------------------------------------------------------------
  const adminEmail = "admin@goenawanermadi.com";
  const adminHash = await bcrypt.hash("Admin123!", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Goenawan Permadi",
      jobTitle: "Pemimpin Redaksi & Penulis Utama",
      departmentId: departments.RED,
      isActive: true,
    },
    create: {
      email: adminEmail,
      name: "Goenawan Permadi",
      jobTitle: "Pemimpin Redaksi & Penulis Utama",
      departmentId: departments.RED,
      passwordHash: adminHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const editorEmail = "editor@goenawanermadi.com";
  const editorHash = await bcrypt.hash("Editor123!", 12);

  await prisma.user.upsert({
    where: { email: editorEmail },
    update: {
      name: "Nadia Kartika",
      jobTitle: "Editor Pelaksana",
      departmentId: departments.RED,
      isActive: true,
    },
    create: {
      email: editorEmail,
      name: "Nadia Kartika",
      jobTitle: "Editor Pelaksana",
      departmentId: departments.RED,
      passwordHash: editorHash,
      role: "EDITOR",
      isActive: true,
    },
  });

  // --------------------------------------------------------------------------
  // 3. CENTRALIZED MEDIA ASSETS (6 Realistic Editorial WebP Assets)
  // --------------------------------------------------------------------------
  const editorialMedia = [
    {
      id: "seed_editorial_1",
      originalName: "meja-kerja-jurnalis-pagi.webp",
      storageKey: "public/images/editorial/editorial-1.webp",
      width: 1600,
      height: 900,
      fileSize: 168400,
      title: "Meja Kerja Jurnalis & Catatan Pagi",
      altText:
        "Meja kayu jati dengan buku catatan, pena, kacamata baca, dan secangkir kopi hitam di cahaya pagi",
      caption: "Ruang sunyi tempat gagasan ditulis sebelum hari menjadi riuh.",
      credit: "Arsip Editorial Goenawan Permadi",
    },
    {
      id: "seed_editorial_2",
      originalName: "forum-seminar-kepemimpinan.webp",
      storageKey: "public/images/editorial/editorial-2.webp",
      width: 1600,
      height: 900,
      fileSize: 184200,
      title: "Forum Diskusi & Kepemimpinan Publik",
      altText:
        "Pembicara senior menyampaikan gagasan di podium kayu di hadapan peserta diskusi budaya Indonesia",
      caption: "Dialog terbuka di ruang publik mempertemukan pengalaman dan generasi baru.",
      credit: "Dokumentasi Forum Gagasan Jawa Tengah",
    },
    {
      id: "seed_editorial_3",
      originalName: "tumpukan-buku-monograf.webp",
      storageKey: "public/images/editorial/editorial-3.webp",
      width: 1600,
      height: 1200,
      fileSize: 156800,
      title: "Tumpukan Buku & Monograf Karya",
      altText:
        "Tumpukan buku sampul keras minimalis berwarna tanah di atas meja batu studio dengan cahaya jendela lembut",
      caption: "Kumpulan buku dan monograf yang merangkum perjalanan pemikiran selama puluhan tahun.",
      credit: "Pustaka Karya Goenawan Permadi",
    },
    {
      id: "seed_editorial_4",
      originalName: "kota-lama-semarang-pagi.webp",
      storageKey: "public/images/editorial/editorial-4.webp",
      width: 1600,
      height: 900,
      fileSize: 192600,
      title: "Kota Lama Semarang di Kabut Pagi",
      altText:
        "Suasana tenang Kota Lama Semarang di pagi hari berkabut keemasan dengan arsitektur bata kolonial",
      caption: "Semarang, kota tempat akar jurnalisme dan ingatan kolektif bertumbuh.",
      credit: "Dokumentasi Kota Semarang",
    },
    {
      id: "seed_editorial_5",
      originalName: "ilustrasi-lentera-ombak-malam.webp",
      storageKey: "public/images/editorial/editorial-5.webp",
      width: 1600,
      height: 900,
      fileSize: 142900,
      title: "Ilustrasi Lentera di Atas Ombak Malam",
      altText:
        "Ilustrasi editorial bernuansa hijau hutan dan putih gading menampilkan lentera menyala di dermaga tenang menghadap ombak malam",
      caption: "Secercah kejernihan di tengah arus informasi yang terus bergerak.",
      credit: "Ilustrasi Editorial Goenawan Permadi",
    },
    {
      id: "seed_editorial_6",
      originalName: "perpustakaan-ruang-baca-jati.webp",
      storageKey: "public/images/editorial/editorial-6.webp",
      width: 1600,
      height: 900,
      fileSize: 189400,
      title: "Perpustakaan & Ruang Baca Kayu Jati",
      altText:
        "Ruang baca klasik Indonesia dengan rak buku kayu jati tinggi dan cahaya matahari sore menembus jendela krepyak",
      caption: "Membaca perlahan adalah cara paling jujur untuk merawat akal sehat.",
      credit: "Pustaka Pribadi Goenawan Permadi",
    },
  ];

  for (const m of editorialMedia) {
    await prisma.mediaAsset.upsert({
      where: { id: m.id },
      update: {
        originalName: m.originalName,
        storageKey: m.storageKey,
        width: m.width,
        height: m.height,
        fileSize: m.fileSize,
        status: "READY",
        visibility: "PUBLIC",
      },
      create: {
        id: m.id,
        originalName: m.originalName,
        storageKey: m.storageKey,
        mimeType: "image/webp",
        fileSize: m.fileSize,
        checksumSha256: sha256Hex(m.id),
        width: m.width,
        height: m.height,
        visibility: "PUBLIC",
        status: "READY",
        version: 1,
        createdById: adminUser.id,
      },
    });

    await prisma.mediaMetadata.upsert({
      where: { mediaId: m.id },
      update: {
        title: m.title,
        altText: m.altText,
        caption: m.caption,
        credit: m.credit,
        copyright: "© 2026 Goenawan Permadi",
      },
      create: {
        mediaId: m.id,
        title: m.title,
        altText: m.altText,
        caption: m.caption,
        credit: m.credit,
        copyright: "© 2026 Goenawan Permadi",
      },
    });

    const variants = [
      { variantName: "THUMBNAIL" as const, width: 150, height: 100, fileSize: 8200 },
      { variantName: "MEDIUM" as const, width: 640, height: 360, fileSize: 48600 },
      { variantName: "LARGE" as const, width: m.width, height: m.height, fileSize: m.fileSize },
    ];

    for (const v of variants) {
      await prisma.mediaVariant.upsert({
        where: {
          mediaId_variantName_format: {
            mediaId: m.id,
            variantName: v.variantName,
            format: "webp",
          },
        },
        update: {
          storageKey: m.storageKey,
          width: v.width,
          height: v.height,
          fileSize: v.fileSize,
          status: "READY",
        },
        create: {
          mediaId: m.id,
          variantName: v.variantName,
          format: "webp",
          storageKey: m.storageKey,
          width: v.width,
          height: v.height,
          fileSize: v.fileSize,
          status: "READY",
        },
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. CATEGORIES & TAGS
  // --------------------------------------------------------------------------
  const categoriesData = [
    {
      name: "Refleksi",
      slug: "refleksi",
      description:
        "Esai kontemplatif tentang kebaikan, kejernihan batin, dan cara memaknai perjalanan hidup sehari-hari.",
    },
    {
      name: "Jurnalisme & Media",
      slug: "jurnalisme-media",
      description:
        "Catatan kritis mengenai etika pers, ruang redaksi, verifikasi fakta, dan masa depan media lokal.",
    },
    {
      name: "Kepemimpinan",
      slug: "kepemimpinan",
      description:
        "Gagasan tentang keteladanan, manajemen organisasi, serta komunikasi publik yang beretika.",
    },
  ];

  const categories: Record<string, string> = {};
  for (const c of categoriesData) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description },
      create: c,
    });
    categories[c.slug] = row.id;
  }

  const tagsData = [
    { name: "Kebaikan", slug: "kebaikan", description: "Nilai kemanusiaan dan kebermanfaatan." },
    { name: "Jurnalisme", slug: "jurnalisme", description: "Dunia pers dan penulisan berita." },
    { name: "Kepemimpinan", slug: "kepemimpinan", description: "Keteladanan dan tata kelola." },
    { name: "Semarang", slug: "semarang", description: "Kisah dan dinamika Jawa Tengah." },
    { name: "Literasi", slug: "literasi", description: "Budaya membaca dan menulis." },
    { name: "Ruang Publik", slug: "ruang-publik", description: "Diskursus warga dan demokrasi." },
  ];

  const tags: Record<string, string> = {};
  for (const t of tagsData) {
    const row = await prisma.tag.upsert({
      where: { slug: t.slug },
      update: { name: t.name, description: t.description },
      create: t,
    });
    tags[t.slug] = row.id;
  }

  // --------------------------------------------------------------------------
  // 5. ARTICLES (9 Published Articles across 3 Categories) + BLOGS (5 Posts)
  // --------------------------------------------------------------------------
  const articlesSeed = [
    // --- KATEGORI 1: REFLEKSI ---
    {
      title: "Menjaga Kejernihan di Tengah Riuhnya Informasi",
      slug: "menjaga-kejernihan-di-tengah-riuhnya-informasi",
      excerpt:
        "Mengapa berhenti sejenak sebelum bereaksi adalah bentuk kecerdasan emosional dan literasi paling penting di era digital.",
      kind: "ARTICLE" as const,
      isPopular: true,
      readingTime: 6,
      publishedAt: new Date("2026-03-18T08:00:00Z"),
      featuredMediaId: "seed_editorial_5",
      departmentId: departments.RED,
      categorySlug: "refleksi",
      tagSlugs: ["kebaikan", "literasi"],
      footnotesJson: [
        {
          text: "Kejernihan bukan berarti ketiadaan masalah, melainkan kemampuan melihat persoalan tanpa dikuasai oleh kepanikan sesaat.",
          source: "Catatan Pagi Redaksi, Semarang 2025",
        },
        {
          text: "Kecepatan arus informasi tidak pernah menggantikan kedalaman pemahaman manusia.",
          source: "Esai Ruang Publik, 2024",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Setiap pagi kita bangun dan langsung disambut ratusan potongan kabar yang berebut perhatian. Sebagian besar hadir dengan nada mendesak, seolah-olah dunia akan runtuh jika kita tidak segera berkomentar dalam lima menit pertama."
        ),
        makeHeading("b2", 2, "Jeda Sebagai Disiplin Berpikir"),
        makeParagraph(
          "b3",
          "Dalam pengalaman panjang di ruang redaksi, keputusan terbaik jarang lahir dari ketergesaan. Ketika kita memberi jarak beberapa jam antara menerima kabar dan menyimpulkan makna, banyak hal yang semula tampak genting ternyata hanyalah riak permukaan."
        ),
        makeQuote(
          "b4",
          "Jangan tergesa menjawab dunia sebelum kamu selesai mendengarkan duduk perkaranya dengan jernih.",
          "Goenawan Permadi"
        ),
        makeHeading("b5", 2, "Tiga Kebiasaan Sederhana Merawat Akal Sehat"),
        makeList("b6", "ordered", [
          "Mulai hari dengan membaca tulisan utuh, bukan potongan judul yang memancing emosi.",
          "Biasakan memverifikasi konteks sebelum membagikan ulang sebuah pernyataan.",
          "Sisihkan waktu sunyi tanpa layar untuk menuliskan pikiran sendiri.",
        ]),
        makeParagraph(
          "b7",
          "Pada akhirnya, kejernihan adalah hadiah yang kita berikan bukan hanya bagi diri sendiri, tetapi juga bagi orang-orang yang berinteraksi dengan kita setiap hari."
        ),
      ],
    },
    {
      title: "Tentang Kebaikan yang Tidak Perlu Riuh",
      slug: "tentang-kebaikan-yang-tidak-perlu-riuh",
      excerpt:
        "Kebaikan yang paling tahan lama sering kali tumbuh di ruang yang sunyi, tanpa panggung dan tanpa tuntutan tepuk tangan.",
      kind: "ARTICLE" as const,
      isPopular: true,
      readingTime: 5,
      publishedAt: new Date("2026-02-24T08:00:00Z"),
      featuredMediaId: "seed_editorial_1",
      departmentId: departments.RED,
      categorySlug: "refleksi",
      tagSlugs: ["kebaikan", "semarang"],
      footnotesJson: [
        {
          text: "Ukuran kebaikan bukan seberapa ramai ia dibicarakan, melainkan seberapa tenang hati orang yang menerimanya.",
          source: "Refleksi Akhir Pekan, 2025",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Kita hidup di masa ketika hampir setiap tindakan baik segera diikuti kamera dan keterangan panjang. Tidak ada yang salah dengan berbagi inspirasi, namun kita perlu waspada ketika niat menolong perlahan bergeser menjadi kebutuhan akan pengakuan."
        ),
        makeHeading("b2", 2, "Ketulusan yang Mengakar"),
        makeParagraph(
          "b3",
          "Di banyak sudut kota, ada guru-guru, penjaga perpustakaan desa, dan warga biasa yang merawat kebaikan puluhan tahun tanpa pernah masuk tajuk berita. Merekalah penopang sunyi yang menjaga peradaban tetap hangat."
        ),
        makeQuote(
          "b4",
          "Berbuat baiklah seperti akar pohon: tidak terlihat oleh mata, namun menghidupi seluruh dahan dan daun.",
          "Catatan Harian"
        ),
        makeParagraph(
          "b5",
          "Saat kita berlatih melakukan satu kebaikan kecil setiap hari tanpa perlu diketahui siapa pun, di situlah karakter kita sedang ditempa menjadi lebih utuh."
        ),
      ],
    },
    {
      title: "Seni Membaca Pelan di Zaman Serba Cepat",
      slug: "seni-membaca-pelan-di-zaman-serba-cepat",
      excerpt:
        "Mengembalikan kenikmatan membaca buku secara utuh agar pikiran tidak terus-menerus terpecah oleh notifikasi.",
      kind: "ARTICLE" as const,
      isPopular: false,
      readingTime: 7,
      publishedAt: new Date("2026-01-19T08:00:00Z"),
      featuredMediaId: "seed_editorial_6",
      departmentId: departments.PUB,
      categorySlug: "refleksi",
      tagSlugs: ["literasi", "kebaikan"],
      footnotesJson: [
        {
          text: "Membaca pelan memungkinkan pembaca berdialog dengan penulis, bukan sekadar memindai kata kunci.",
          source: "Pengantar Diskusi Literasi Semarang, 2024",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Banyak orang mengeluh tidak lagi sanggup menyelesaikan satu bab buku tanpa melirik ponsel setiap tiga menit. Gejala ini bukan karena kita kehilangan minat belajar, melainkan karena otot perhatian kita jarang dilatih untuk bertahan lama."
        ),
        makeHeading("b2", 2, "Membangun Ruang Baca Pribadi"),
        makeParagraph(
          "b3",
          "Cukup sisihkan dua puluh menit menjelang malam dengan lampu hangat dan pensil di tangan. Garis bawahi kalimat yang menggugah, lalu tuliskan satu paragraf tanggapan di buku catatan. Dalam sebulan, cara kita berpikir dan berbicara akan terasa jauh lebih tertata."
        ),
      ],
    },

    // --- KATEGORI 2: JURNALISME & MEDIA ---
    {
      title: "Etika Ruang Redaksi dan Masa Depan Pers Lokal",
      slug: "etika-ruang-redaksi-dan-masa-depan-pers-lokal",
      excerpt:
        "Di tengah gempuran algoritma, mengapa jurnalisme lokal yang akurat dan berempati justru semakin dibutuhkan masyarakat.",
      kind: "ARTICLE" as const,
      isPopular: true,
      readingTime: 8,
      publishedAt: new Date("2026-03-05T08:00:00Z"),
      featuredMediaId: "seed_editorial_4",
      departmentId: departments.MED,
      categorySlug: "jurnalisme-media",
      tagSlugs: ["jurnalisme", "semarang", "ruang-publik"],
      footnotesJson: [
        {
          text: "Kepercayaan publik adalah satu-satunya mata uang yang tidak bisa dibeli oleh iklan maupun algoritma.",
          source: "Forum Pemimpin Redaksi Jawa Tengah, 2025",
        },
        {
          text: "Verifikasi adalah jantung jurnalisme; tanpa verifikasi, berita hanyalah desas-desus yang dicetak rapi.",
          source: "Pedoman Etika Penulisan, 2023",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Media lokal memiliki kedekatan yang tidak dimiliki platform global: ia mengenal nama jalan, sejarah kampung, dan denyut persoalan warganya. Ketika pers lokal melemah, masyarakat kehilangan cermin yang jujur atas lingkungannya sendiri."
        ),
        makeHeading("b2", 2, "Kembali ke Disiplin Verifikasi"),
        makeParagraph(
          "b3",
          "Tantangan terbesar jurnalisme hari ini bukan kekurangan berita, melainkan godaan untuk mengorbankan akurasi demi kecepatan klik. Ruang redaksi yang bertahan selalu memegang prinsip sederhana: lebih baik terlambat lima menit dengan fakta utuh daripada tercepat namun menyesatkan."
        ),
        makeList("b4", "unordered", [
          "Konfirmasi minimal dua sumber independen untuk isu berdampak publik.",
          "Pisahkan secara tegas antara laporan fakta, opini, dan advertorial.",
          "Beri ruang hak jawab yang proporsional bagi semua pihak.",
        ]),
      ],
    },
    {
      title: "Menulis Berita dengan Empati Tanpa Kehilangan Objektivitas",
      slug: "menulis-berita-dengan-empati-tanpa-kehilangan-objektivitas",
      excerpt:
        "Objektivitas bukan berarti dingin dan tak peduli; ia adalah keberanian menyampaikan fakta secara adil sambil menghormati martabat manusia.",
      kind: "ARTICLE" as const,
      isPopular: false,
      readingTime: 6,
      publishedAt: new Date("2026-02-09T08:00:00Z"),
      featuredMediaId: "seed_editorial_1",
      departmentId: departments.RED,
      categorySlug: "jurnalisme-media",
      tagSlugs: ["jurnalisme", "kebaikan"],
      footnotesJson: [
        {
          text: "Setiap angka statistik dalam laporan bencana atau ekonomi selalu mewakili wajah manusia yang nyata.",
          source: "Kuliah Umum Jurnalisme, 2024",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Sering muncul anggapan bahwa jurnalis yang baik harus sepenuhnya berjarak hingga kehilangan kepekaan rasa. Padahal, empati justru membantu wartawan mengajukan pertanyaan yang tepat dan menghindari sensasionalisme yang melukai korban."
        ),
        makeHeading("b2", 2, "Bahasa yang Jernih, Bukan Menghakimi"),
        makeParagraph(
          "b3",
          "Pemilihan kata yang presisi memperlihatkan integritas penulis. Ketika fakta disusun dengan jujur dan jernih, pembaca memiliki ruang merdeka untuk menarik kesimpulan tanpa merasa digurui."
        ),
      ],
    },
    {
      title: "Transformasi Media Cetak ke Ekosistem Digital",
      slug: "transformasi-media-cetak-ke-ekosistem-digital",
      excerpt:
        "Pelajaran penting dari peralihan industri surat kabar menuju media multiplatform yang berkelanjutan.",
      kind: "ARTICLE" as const,
      isPopular: false,
      readingTime: 7,
      publishedAt: new Date("2025-12-28T08:00:00Z"),
      featuredMediaId: "seed_editorial_3",
      departmentId: departments.MED,
      categorySlug: "jurnalisme-media",
      tagSlugs: ["jurnalisme", "ruang-publik"],
      footnotesJson: [
        {
          text: "Kertas boleh berubah menjadi layar, tetapi ruh jurnalisme tetap sama: melayani kepentingan publik.",
          source: "Simposium Media Daerah, 2024",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Transformasi digital bukan sekadar memindahkan naskah koran ke situs web. Ia menuntut perubahan budaya kerja, cara mendengar pembaca, dan keberanian membangun model bisnis yang menghargai kualitas konten."
        ),
        makeHeading("b2", 2, "Komunitas Sebagai Aset Utama"),
        makeParagraph(
          "b3",
          "Media yang tumbuh sehat di era digital adalah media yang membangun hubungan jangka panjang dengan pembacanya melalui buletin berkala, forum luring, dan liputan mendalam yang tidak lekang dalam satu hari."
        ),
      ],
    },

    // --- KATEGORI 3: KEPEMIMPINAN ---
    {
      title: "Kepemimpinan yang Mendengar Sebelum Memutuskan",
      slug: "kepemimpinan-yang-mendengar-sebelum-memutuskan",
      excerpt:
        "Pemimpin yang kuat bukanlah yang paling lantang berbicara di ruang rapat, melainkan yang paling jernih menangkap suara yang tak terucap.",
      kind: "ARTICLE" as const,
      isPopular: true,
      readingTime: 6,
      publishedAt: new Date("2026-03-11T08:00:00Z"),
      featuredMediaId: "seed_editorial_2",
      departmentId: departments.MED,
      categorySlug: "kepemimpinan",
      tagSlugs: ["kepemimpinan", "ruang-publik"],
      footnotesJson: [
        {
          text: "Organisasi sering gagal bukan karena kurangnya ide brilian, melainkan karena pemimpinnya berhenti mendengar kenyataan di lapangan.",
          source: "Catatan Konsultansi Organisasi, 2025",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Di banyak organisasi, semakin tinggi jabatan seseorang, semakin sedikit kabar jujur yang sampai ke mejanya. Orang-orang di sekitar cenderung menyampaikan kabar yang menyenangkan, sementara persoalan mendasar menumpuk di bawah permukaan."
        ),
        makeHeading("b2", 2, "Menciptakan Ruang Aman untuk Berbeda Pendapat"),
        makeParagraph(
          "b3",
          "Seorang pemimpin perlu sengaja turun ke lapangan, duduk setara dengan tim pelaksana, dan bertanya tanpa nada menghakimi. Dari percakapan yang tulus seperti inilah keputusan strategis yang membumi dapat dirumuskan."
        ),
        makeQuote(
          "b4",
          "Kewibawaan lahir dari konsistensi antara ucapan dan tindakan, bukan dari jarak yang dibangun di balik jabatan.",
          "Goenawan Permadi"
        ),
      ],
    },
    {
      title: "Membangun Komunikasi Publik yang Jujur di Saat Krisis",
      slug: "membangun-komunikasi-publik-yang-jujur-di-saat-krisis",
      excerpt:
        "Prinsip komunikasi transparan ketika institusi menghadapi tekanan dan sorotan masyarakat luas.",
      kind: "ARTICLE" as const,
      isPopular: false,
      readingTime: 5,
      publishedAt: new Date("2026-01-30T08:00:00Z"),
      featuredMediaId: "seed_editorial_2",
      departmentId: departments.MED,
      categorySlug: "kepemimpinan",
      tagSlugs: ["kepemimpinan", "jurnalisme", "ruang-publik"],
      footnotesJson: [
        {
          text: "Dalam krisis, menutupi kesalahan hampir selalu menimbulkan kerusakan yang jauh lebih besar daripada kesalahan itu sendiri.",
          source: "Modul Komunikasi Krisis, 2025",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Masyarakat jauh lebih pemaaf terhadap institusi yang mengakui kekeliruan secara terbuka dan segera memperbaikinya, dibandingkan institusi yang sibuk menyusun alasan berbelit-belit."
        ),
        makeHeading("b2", 2, "Empat Langkah Komunikasi Krisis"),
        makeList("b3", "ordered", [
          "Akui situasi dengan fakta yang telah terverifikasi.",
          "Tunjukkan empati nyata kepada pihak yang terdampak.",
          "Sampaikan langkah perbaikan konkret beserta tenggat waktunya.",
          "Laporkan perkembangan secara berkala hingga persoalan tuntas.",
        ]),
      ],
    },
    {
      title: "Merawat Regenerasi dan Estafet Gagasan",
      slug: "merawat-regenerasi-dan-estafet-gagasan",
      excerpt:
        "Keberhasilan sejati seorang senior diukur dari seberapa siap generasi berikutnya melampaui capaian hari ini.",
      kind: "ARTICLE" as const,
      isPopular: false,
      readingTime: 5,
      publishedAt: new Date("2025-11-22T08:00:00Z"),
      featuredMediaId: "seed_editorial_6",
      departmentId: departments.PUB,
      categorySlug: "kepemimpinan",
      tagSlugs: ["kepemimpinan", "literasi", "semarang"],
      footnotesJson: [
        {
          text: "Estafet gagasan membutuhkan kerendahan hati generasi lama untuk memberi panggung dan keberanian generasi baru untuk memikul tanggung jawab.",
          source: "Pidato Kebudayaan Semarang, 2024",
        },
      ],
      contentJson: [
        makeParagraph(
          "b1",
          "Tidak ada karya besar yang selesai dalam satu generasi. Tugas kita bukan menggenggam peran selama mungkin, melainkan menyiapkan ruang tumbuh agar anak-anak muda bisa melangkah lebih jauh dengan fondasi nilai yang kokoh."
        ),
      ],
    },

    // --- 5 BLOG POSTS (untuk halaman /newsletter) ---
    {
      title: "Surat Pagi #14: Mengapa Kita Perlu Menulis Jurnal Harian",
      slug: "surat-pagi-14-mengapa-kita-perlu-menulis-jurnal-harian",
      excerpt:
        "Catatan singkat mingguan tentang kebiasaan menulis tiga paragraf setiap pagi untuk merapikan pikiran.",
      kind: "BLOG" as const,
      isPopular: false,
      readingTime: 3,
      publishedAt: new Date("2026-03-22T07:00:00Z"),
      featuredMediaId: "seed_editorial_1",
      departmentId: departments.RED,
      categorySlug: "refleksi",
      tagSlugs: ["literasi", "kebaikan"],
      footnotesJson: [],
      contentJson: [
        makeParagraph(
          "b1",
          "Sahabat pembaca, minggu ini saya kembali membuka buku catatan lama dari lima tahun silam. Betapa banyak kekhawatiran yang dulu terasa besar, ternyata telah terlewati dengan baik. Menulis jurnal membantu kita melihat hidup dengan perspektif yang lebih lapang."
        ),
      ],
    },
    {
      title: "Surat Pagi #13: Kopi Hitam dan Percakapan di Kota Lama",
      slug: "surat-pagi-13-kopi-hitam-dan-percakapan-di-kota-lama",
      excerpt:
        "Obrolan hangat bersama penulis muda Semarang tentang masa depan buku cetak dan ruang diskusi independen.",
      kind: "BLOG" as const,
      isPopular: false,
      readingTime: 4,
      publishedAt: new Date("2026-03-15T07:00:00Z"),
      featuredMediaId: "seed_editorial_4",
      departmentId: departments.RED,
      categorySlug: "refleksi",
      tagSlugs: ["semarang", "literasi"],
      footnotesJson: [],
      contentJson: [
        makeParagraph(
          "b1",
          "Pagi tadi di sudut Kota Lama Semarang, saya berbincang dengan beberapa pegiat literasi muda. Semangat mereka merawat komunitas baca meyakinkan saya bahwa tradisi berpikir mendalam tidak pernah benar-benar padam."
        ),
      ],
    },
    {
      title: "Surat Pagi #12: Tiga Buku yang Mengubah Cara Saya Memandang Waktu",
      slug: "surat-pagi-12-tiga-buku-yang-mengubah-cara-saya-memandang-waktu",
      excerpt:
        "Rekomendasi bacaan akhir pekan tentang kesabaran, ketekunan berkarya, dan seni menikmati proses.",
      kind: "BLOG" as const,
      isPopular: false,
      readingTime: 4,
      publishedAt: new Date("2026-03-08T07:00:00Z"),
      featuredMediaId: "seed_editorial_3",
      departmentId: departments.PUB,
      categorySlug: "refleksi",
      tagSlugs: ["literasi"],
      footnotesJson: [],
      contentJson: [
        makeParagraph(
          "b1",
          "Sering kali pembaca bertanya buku apa yang layak dibaca ulang lebih dari sekali. Minggu ini saya merangkum tiga judul yang selalu kembali saya buka setiap kali merasa langkah terlalu tergesa."
        ),
      ],
    },
    {
      title: "Surat Pagi #11: Belajar dari Kegagalan yang Jujur",
      slug: "surat-pagi-11-belajar-dari-kegagalan-yang-jujur",
      excerpt:
        "Setiap proyek yang tidak berjalan sesuai rencana menyimpan pelajaran berharga jika kita berani mengevaluasinya tanpa mencari kambing hitam.",
      kind: "BLOG" as const,
      isPopular: false,
      readingTime: 3,
      publishedAt: new Date("2026-03-01T07:00:00Z"),
      featuredMediaId: "seed_editorial_5",
      departmentId: departments.RED,
      categorySlug: "kepemimpinan",
      tagSlugs: ["kepemimpinan", "kebaikan"],
      footnotesJson: [],
      contentJson: [
        makeParagraph(
          "b1",
          "Tidak semua gagasan yang kita kerjakan sepenuh hati langsung membuahkan hasil. Namun kegagalan yang dievaluasi dengan jujur selalu meninggalkan kompas yang lebih akurat untuk perjalanan berikutnya."
        ),
      ],
    },
    {
      title: "Surat Pagi #10: Merawat Percakapan yang Sehat di Ruang Digital",
      slug: "surat-pagi-10-merawat-percakapan-yang-sehat-di-ruang-digital",
      excerpt:
        "Bagaimana menjaga adab berdiskusi di media sosial agar perbedaan pandangan tetap melahirkan gagasan, bukan permusuhan.",
      kind: "BLOG" as const,
      isPopular: false,
      readingTime: 4,
      publishedAt: new Date("2026-02-22T07:00:00Z"),
      featuredMediaId: "seed_editorial_2",
      departmentId: departments.MED,
      categorySlug: "jurnalisme-media",
      tagSlugs: ["ruang-publik", "jurnalisme"],
      footnotesJson: [],
      contentJson: [
        makeParagraph(
          "b1",
          "Perbedaan pendapat adalah hal paling wajar dalam masyarakat demokratis. Yang membuat ruang digital terasa melelahkan bukan perbedaannya, melainkan hilangnya kesediaan untuk mendengarkan dengan hormat."
        ),
      ],
    },
  ];

  for (const item of articlesSeed) {
    const plainText = item.contentJson
      .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : ""))
      .join("\n\n");

    const article = await prisma.article.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        excerpt: item.excerpt,
        contentJson: item.contentJson,
        contentText: plainText,
        footnotesJson: item.footnotesJson,
        kind: item.kind,
        isPopular: item.isPopular,
        readingTime: item.readingTime,
        status: "PUBLISHED",
        publishedAt: item.publishedAt,
        featuredMediaId: item.featuredMediaId,
        ogMediaId: item.featuredMediaId,
        departmentId: item.departmentId,
        metaTitle: item.title,
        metaDescription: item.excerpt,
        ogTitle: item.title,
        ogDescription: item.excerpt,
      },
      create: {
        title: item.title,
        slug: item.slug,
        excerpt: item.excerpt,
        contentJson: item.contentJson,
        contentText: plainText,
        footnotesJson: item.footnotesJson,
        kind: item.kind,
        isPopular: item.isPopular,
        readingTime: item.readingTime,
        status: "PUBLISHED",
        publishedAt: item.publishedAt,
        authorId: adminUser.id,
        departmentId: item.departmentId,
        featuredMediaId: item.featuredMediaId,
        ogMediaId: item.featuredMediaId,
        metaTitle: item.title,
        metaDescription: item.excerpt,
        ogTitle: item.title,
        ogDescription: item.excerpt,
      },
    });

    // Category relation
    const catId = categories[item.categorySlug];
    if (catId) {
      await prisma.articleCategory.upsert({
        where: { articleId_categoryId: { articleId: article.id, categoryId: catId } },
        update: {},
        create: { articleId: article.id, categoryId: catId },
      });
    }

    // Tag relations
    for (const tagSlug of item.tagSlugs) {
      const tagId = tags[tagSlug];
      if (tagId) {
        await prisma.articleTag.upsert({
          where: { articleId_tagId: { articleId: article.id, tagId } },
          update: {},
          create: { articleId: article.id, tagId },
        });
      }
    }

    // MediaUsage relation
    if (item.featuredMediaId) {
      await prisma.mediaUsage.upsert({
        where: {
          mediaId_contentId_contentType_usageType: {
            mediaId: item.featuredMediaId,
            contentId: article.id,
            contentType: "ARTICLE",
            usageType: "FEATURED_IMAGE",
          },
        },
        update: {},
        create: {
          mediaId: item.featuredMediaId,
          contentId: article.id,
          contentType: "ARTICLE",
          usageType: "FEATURED_IMAGE",
        },
      });
    }
  }

  // --------------------------------------------------------------------------
  // 6. WORKS (4 Books & Monographs for /karya & Homepage)
  // --------------------------------------------------------------------------
  const worksSeed = [
    {
      slug: "menjaga-api-jurnalisme-daerah",
      title: "Menjaga Api Jurnalisme Daerah",
      year: "2024",
      category: "BUKU",
      summary:
        "Refleksi mendalam tiga dekade memimpin ruang redaksi di Jawa Tengah: bagaimana pers lokal bertahan menjaga integritas, merawat kepercayaan publik, dan beradaptasi di tengah disrupsi digital.",
      ratingLabel: "4.8 di Google Books",
      externalUrl: "https://books.google.com",
      isPrimary: true,
      sortOrder: 1,
      coverMediaId: "seed_editorial_3",
    },
    {
      slug: "catatan-kejernihan-di-ruang-publik",
      title: "Catatan Kejernihan di Ruang Publik",
      year: "2022",
      category: "ESAI & BUKU",
      summary:
        "Kumpulan 40 esai pilihan tentang kepemimpinan yang mendengar, komunikasi krisis, dan etika berdialog di tengah riuhnya arus informasi modern.",
      ratingLabel: "4.9 di Google Books",
      externalUrl: "https://books.google.com",
      isPrimary: false,
      sortOrder: 2,
      coverMediaId: "seed_editorial_1",
    },
    {
      slug: "semarang-dalam-ingatan-dan-kata",
      title: "Semarang dalam Ingatan dan Kata",
      year: "2019",
      category: "MONOGRAF",
      summary:
        "Potret sosial, budaya, dan perubahan wajah Kota Semarang dari sudut pandang jurnalis yang tumbuh bersama denyut kota pesisir utara Jawa.",
      ratingLabel: "4.7 di Google Books",
      externalUrl: "https://books.google.com",
      isPrimary: false,
      sortOrder: 3,
      coverMediaId: "seed_editorial_4",
    },
    {
      slug: "kebaikan-yang-bekerja-dalam-sunyi",
      title: "Kebaikan yang Bekerja dalam Sunyi",
      year: "2016",
      category: "BUKU",
      summary:
        "Kisah-kisah inspiratif warga biasa, guru, dan pegiat literasi yang menggerakkan perubahan nyata dari akar rumput tanpa mencari sorotan.",
      ratingLabel: "4.8 di Google Books",
      externalUrl: "https://books.google.com",
      isPrimary: false,
      sortOrder: 4,
      coverMediaId: "seed_editorial_6",
    },
  ];

  for (const w of worksSeed) {
    const work = await prisma.work.upsert({
      where: { slug: w.slug },
      update: {
        title: w.title,
        year: w.year,
        category: w.category,
        summary: w.summary,
        ratingLabel: w.ratingLabel,
        externalUrl: w.externalUrl,
        isPrimary: w.isPrimary,
        sortOrder: w.sortOrder,
        status: "PUBLISHED",
        coverMediaId: w.coverMediaId,
      },
      create: {
        ...w,
        status: "PUBLISHED",
      },
    });

    if (w.coverMediaId) {
      await prisma.mediaUsage.upsert({
        where: {
          mediaId_contentId_contentType_usageType: {
            mediaId: w.coverMediaId,
            contentId: work.id,
            contentType: "WORK",
            usageType: "COVER",
          },
        },
        update: {},
        create: {
          mediaId: w.coverMediaId,
          contentId: work.id,
          contentType: "WORK",
          usageType: "COVER",
        },
      });
    }
  }

  // --------------------------------------------------------------------------
  // 7. LIFE TIMELINE (4 Milestones for /about)
  // --------------------------------------------------------------------------
  const existingTimelineCount = await prisma.lifeTimeline.count();
  if (existingTimelineCount === 0) {
    const timelineSeed = [
      {
        year: "1965",
        label: "Akar & Masa Muda di Jawa Tengah",
        description:
          "Tumbuh dalam lingkungan yang menanamkan kecintaan pada buku, surat kabar pagi, dan tradisi berdiskusi secara terbuka bersama keluarga dan warga sekitar.",
        sortOrder: 1,
        mediaId: "seed_editorial_4",
      },
      {
        year: "1990",
        label: "Memulai Perjalanan di Ruang Redaksi",
        description:
          "Meniti karier sebagai reporter lapangan hingga redaktur, belajar langsung arti verifikasi fakta, empati kepada narasumber, dan ketekunan menulis setiap hari.",
        sortOrder: 2,
        mediaId: "seed_editorial_1",
      },
      {
        year: "2010",
        label: "Pemimpin Redaksi & Penerbitan Buku",
        description:
          "Dipercaya memimpin transformasi redaksi media di Jawa Tengah sekaligus mulai membukukan esai-esai pilihan tentang jurnalisme, kepemimpinan, dan kemanusiaan.",
        sortOrder: 3,
        mediaId: "seed_editorial_2",
      },
      {
        year: "2026",
        label: "Konsultan Media, Penulis & Mentor",
        description:
          "Aktif mendampingi institusi dalam strategi komunikasi publik, mengisi forum literasi, serta berbagi gagasan jernih melalui tulisan dan buletin berkala.",
        sortOrder: 4,
        mediaId: "seed_editorial_6",
      },
    ];

    for (const t of timelineSeed) {
      const created = await prisma.lifeTimeline.create({ data: t });
      if (t.mediaId) {
        await prisma.mediaUsage.upsert({
          where: {
            mediaId_contentId_contentType_usageType: {
              mediaId: t.mediaId,
              contentId: created.id,
              contentType: "TIMELINE",
              usageType: "FEATURED_IMAGE",
            },
          },
          update: {},
          create: {
            mediaId: t.mediaId,
            contentId: created.id,
            contentType: "TIMELINE",
            usageType: "FEATURED_IMAGE",
          },
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // 8. PRINCIPLES (4 Principles for /about & /principle)
  // --------------------------------------------------------------------------
  const existingPrincipleCount = await prisma.principleItem.count();
  if (existingPrincipleCount === 0) {
    await prisma.principleItem.createMany({
      data: [
        {
          title: "Kejernihan Sebelum Kecepatan",
          summary:
            "Di tengah dunia yang selalu menuntut reaksi instan, memilih berhenti sejenak untuk memeriksa fakta dan menenangkan pikiran adalah bentuk tanggung jawab paling tinggi.",
          showOnAbout: true,
          sortOrder: 1,
        },
        {
          title: "Menulis untuk Merawat Kemanusiaan",
          summary:
            "Setiap kalimat yang dipublikasikan membawa dampak. Tulisan yang baik tidak sekadar memamerkan kecerdasan, tetapi menghadirkan terang, empati, dan ruang dialog yang adil.",
          showOnAbout: true,
          sortOrder: 2,
        },
        {
          title: "Kepemimpinan yang Mendengar",
          summary:
            "Kewibawaan sejati tidak dibangun dari jarak kekuasaan, melainkan dari kesediaan mendengar dengan tulus, menjaga integritas, dan memberi ruang tumbuh bagi generasi penerus.",
          showOnAbout: true,
          sortOrder: 3,
        },
        {
          title: "Kebaikan yang Konsisten dalam Sunyi",
          summary:
            "Perubahan yang bertahan lama jarang lahir dari sensasi sesaat. Ia tumbuh dari disiplin kecil yang diulang setiap hari dengan ketulusan, bahkan ketika tidak ada sorotan kamera.",
          showOnAbout: false,
          sortOrder: 4,
        },
      ],
    });
  }

  // --------------------------------------------------------------------------
  // 9. SITE CONFIG (Quotes, Hero, Stats, Quick Links & Social Media)
  // --------------------------------------------------------------------------
  const siteConfigPayload = {
    heroTitle: "Goenawan Permadi",
    heroBio:
      "Penulis, jurnalis, dan konsultan media di Jawa Tengah. Merawat gagasan, prinsip hidup, dan karya editorial untuk ruang publik yang jernih.",
    heroMotto: "MENJAGA KEJERNIHAN / 2026",
    ratingLabel: "4.8 di Google Books",
    statCopiesValue: "20k",
    statCopiesLabel: "EKSEMPLAR TERJUAL",
    statProjectsValue: "85+",
    statProjectsLabel: "PROYEK KREATIF",
    homeAboutQuote: "KEJERNIHAN ADALAH KEBERANIAN",
    homeAboutSubtitle: "BACA LEBIH LANJUT KISAH PERJALANAN DAN GAGASAN SAYA",
    aboutCtaQuote: "MENULIS ADALAH MERAWAT INGATAN",
    aboutCtaSubtitle: "JADILAH YANG TERBAIK MULAI DARI HARI INI",
    principleCtaQuote: "BERBUAT BAIK TANPA PERLU RIUH",
    principleCtaSubtitle: "PRINSIP HIDUP UNTUK RUANG PUBLIK YANG JERNIH",
    quickLink1Label: "Arsip Artikel",
    quickLink1Href: "/articles",
    quickLink2Label: "Panel CMS",
    quickLink2Href: "/admin",
    socialFacebook: "https://facebook.com/goenawanpermadi",
    socialYoutube: "https://youtube.com/@goenawanpermadi",
    socialInstagram: "https://instagram.com/goenawanpermadi",
    socialX: "https://x.com/goenawanpermadi",
    socialLinkedin: "https://linkedin.com/in/goenawanpermadi",
  };

  await prisma.siteConfig.upsert({
    where: { key: "site_content_v1" },
    update: {
      valueJson: siteConfigPayload,
      updatedById: adminUser.id,
    },
    create: {
      key: "site_content_v1",
      valueJson: siteConfigPayload,
      updatedById: adminUser.id,
    },
  });

  console.log("[seed] Selesai! Data realistis berhasil dimasukkan:", {
    departments: departmentsData.length,
    users: 2,
    mediaAssets: editorialMedia.length,
    categories: categoriesData.length,
    tags: tagsData.length,
    articles: articlesSeed.filter((a) => a.kind === "ARTICLE").length,
    blogs: articlesSeed.filter((a) => a.kind === "BLOG").length,
    works: worksSeed.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
