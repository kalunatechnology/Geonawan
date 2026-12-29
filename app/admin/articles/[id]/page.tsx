import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ArticleEditorClient from "@/components/cms/ArticleEditorClient";
import { getCurrentUser } from "@/lib/auth/session";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const { id } = await params;

  return (
    <AdminShell title="Edit Artikel">
      <ArticleEditorClient articleId={id} />
    </AdminShell>
  );
}
