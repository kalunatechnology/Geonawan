import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";
import SiteContentClient from "@/components/cms/SiteContentClient";

export default async function AdminSiteContentPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Pengaturan Konten Situs">
      <SiteContentClient />
    </AdminShell>
  );
}
