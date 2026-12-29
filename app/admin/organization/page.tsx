import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";
import OrganizationManagerClient from "@/components/cms/OrganizationManagerClient";

export default async function AdminOrganizationPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Organisasi & Departemen (ERP)">
      <OrganizationManagerClient />
    </AdminShell>
  );
}
