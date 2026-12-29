import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";
import WorksManagerClient from "@/components/cms/WorksManagerClient";

export default async function AdminWorksPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Karya & Buku">
      <WorksManagerClient />
    </AdminShell>
  );
}
