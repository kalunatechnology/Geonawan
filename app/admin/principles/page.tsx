import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";
import PrinciplesManagerClient from "@/components/cms/PrinciplesManagerClient";

export default async function AdminPrinciplesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Prinsipil">
      <PrinciplesManagerClient />
    </AdminShell>
  );
}
