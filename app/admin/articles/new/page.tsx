import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ArticleEditorClient from "@/components/cms/ArticleEditorClient";
import { getCurrentUser } from "@/lib/auth/session";

export default async function NewArticlePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Tulis Artikel Baru">
      <ArticleEditorClient />
    </AdminShell>
  );
}
