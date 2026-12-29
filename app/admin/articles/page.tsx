import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ArticlesListClient from "@/components/cms/ArticlesListClient";
import { getCurrentUser } from "@/lib/auth/session";

export default async function AdminArticlesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell
      title="Manajemen Artikel"
      actions={
        <Link
          href="/admin/articles/new"
          className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          + Tulis Artikel
        </Link>
      }
    >
      <ArticlesListClient />
    </AdminShell>
  );
}
