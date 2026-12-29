import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Clock,
  FileCheck2,
  FileClock,
  FileEdit,
  FileText,
  Image as ImageIcon,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const [
    totalArticles,
    publishedCount,
    inReviewCount,
    draftCount,
    scheduledCount,
    archivedCount,
    totalMedia,
    readyMedia,
    worksCount,
    usersCount,
    departmentsCount,
    recentArticles,
    categoriesWithCounts,
    recentRevisions,
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.article.count({ where: { status: "IN_REVIEW" } }),
    prisma.article.count({ where: { status: "DRAFT" } }),
    prisma.article.count({ where: { status: "SCHEDULED" } }),
    prisma.article.count({ where: { status: "ARCHIVED" } }),
    prisma.mediaAsset.count({ where: { deletedAt: null } }),
    prisma.mediaAsset.count({ where: { status: "READY", deletedAt: null } }),
    prisma.work.count(),
    prisma.user.count(),
    prisma.department.count().catch(() => 0),
    prisma.article.findMany({
      include: {
        author: { select: { name: true } },
        categories: { include: { category: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    prisma.category.findMany({
      include: { _count: { select: { articles: true } } },
      orderBy: { name: "asc" },
      take: 6,
    }),
    prisma.articleRevision
      .findMany({
        include: {
          changedBy: { select: { name: true } },
          article: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      })
      .catch(() => []),
  ]);

  const kpis = [
    {
      label: "Total Konten",
      value: totalArticles,
      sub: `${publishedCount} Published`,
      icon: FileText,
      href: "/admin/articles",
    },
    {
      label: "Menunggu Review",
      value: inReviewCount,
      sub: `${draftCount} Draft • ${scheduledCount} Scheduled`,
      icon: FileClock,
      href: "/admin/articles",
    },
    {
      label: "Media WebP Aktif",
      value: readyMedia,
      sub: `dari ${totalMedia} total aset`,
      icon: ImageIcon,
      href: "/admin/media",
    },
    {
      label: "Karya & Organisasi",
      value: worksCount,
      sub: `${usersCount} User • ${departmentsCount} Divisi`,
      icon: Building2,
      href: "/admin/works",
    },
  ];

  const maxCatCount = Math.max(
    1,
    ...categoriesWithCounts.map((c) => c._count.articles)
  );

  return (
    <AdminShell title="Dashboard">
      <div className="space-y-6">
        {/* Welcome & Quick Actions Strip */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-black/10 bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#355143] uppercase">
              Selamat Datang, {user.name} ({user.role})
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0D0D0D]">
              Ringkasan Ekosistem Konten &amp; Media
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/site-content"
              className="inline-flex items-center gap-2 rounded-lg border border-black/15 px-3.5 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-black/5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Pengaturan Situs</span>
            </Link>
            <Link
              href="/admin/media"
              className="inline-flex items-center gap-2 rounded-lg border border-black/15 px-3.5 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-black/5"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Media Library</span>
            </Link>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-2 rounded-lg border border-black/15 px-3.5 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-black/5"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Pengguna</span>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="cms-card rounded-xl border border-black/10 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#565656]">
                    {item.label}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9EEE8] text-[#355143]">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-[#0D0D0D]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-[#565656]">{item.sub}</p>
              </Link>
            );
          })}
        </div>

        {/* Status Pipeline Breakdown */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: "Draft", count: draftCount, icon: FileEdit },
            { label: "In Review", count: inReviewCount, icon: FileClock },
            { label: "Scheduled", count: scheduledCount, icon: Clock },
            { label: "Published", count: publishedCount, icon: FileCheck2 },
            { label: "Archived", count: archivedCount, icon: BookOpen },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="flex items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-3"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#565656]">
                  <Icon className="h-3.5 w-3.5 text-[#355143]" />
                  <span>{s.label}</span>
                </div>
                <span className="text-base font-bold text-[#0D0D0D]">
                  {s.count}
                </span>
              </div>
            );
          })}
        </div>

        {/* Main Analytical Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Recent Content Table */}
          <div className="rounded-xl border border-black/10 bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0D0D0D]">
                Konten Terbaru
              </h3>
              <Link
                href="/admin/articles"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#355143] hover:underline"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentArticles.length === 0 ? (
              <div className="mt-6 rounded-lg border border-dashed border-black/15 p-8 text-center text-xs text-[#565656]">
                Belum ada artikel atau blog. Klik tombol{" "}
                <strong>Tulis Konten</strong> di kanan atas untuk memulai.
              </div>
            ) : (
              <div className="mt-4 divide-y divide-black/10">
                {recentArticles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/admin/articles/${art.id}`}
                    className="flex items-center justify-between gap-4 py-3 transition hover:bg-black/[0.02]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0D0D0D]">
                        {art.title}
                      </p>
                      <p className="text-xs text-[#565656]">
                        {art.kind} • {art.author.name} •{" "}
                        {new Date(art.updatedAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        art.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : art.status === "IN_REVIEW"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {art.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Category Distribution & Activity Timeline */}
          <div className="space-y-6 lg:col-span-5">
            {/* Category Bar Visualization */}
            <div className="rounded-xl border border-black/10 bg-white p-6">
              <h3 className="text-sm font-bold text-[#0D0D0D]">
                Distribusi Konten per Kategori
              </h3>
              {categoriesWithCounts.length === 0 ? (
                <p className="mt-4 text-xs text-[#565656]">
                  Belum ada kategori terdaftar.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {categoriesWithCounts.map((cat) => {
                    const pct = Math.round(
                      (cat._count.articles / maxCatCount) * 100
                    );
                    return (
                      <div key={cat.id}>
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-[#0D0D0D]">{cat.name}</span>
                          <span className="text-[#565656]">
                            {cat._count.articles}
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E9EEE8]">
                          <div
                            className="h-full rounded-full bg-[#355143] transition-all duration-300"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Revision Activity Timeline */}
            <div className="rounded-xl border border-black/10 bg-white p-6">
              <h3 className="text-sm font-bold text-[#0D0D0D]">
                Aktivitas Revisi Terbaru
              </h3>
              {recentRevisions.length === 0 ? (
                <p className="mt-4 text-xs text-[#565656]">
                  Riwayat perubahan konten akan muncul di sini otomatis.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {recentRevisions.map((rev) => (
                    <div
                      key={rev.id}
                      className="border-l-2 border-[#355143] pl-3 text-xs"
                    >
                      <p className="font-semibold text-[#0D0D0D]">
                        v{rev.version} — {rev.article.title}
                      </p>
                      <p className="text-[#565656]">
                        {rev.changedBy.name} • {rev.changeNote || rev.status} •{" "}
                        {new Date(rev.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
