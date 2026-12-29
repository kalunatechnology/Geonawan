import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import TaxonomyClient from "@/components/cms/TaxonomyClient";
import { getCurrentUser } from "@/lib/auth/session";

export default async function AdminTaxonomyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Kategori & Tags">
      <TaxonomyClient />
    </AdminShell>
  );
}
