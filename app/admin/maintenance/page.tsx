import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import MaintenanceClient from "@/components/admin/MaintenanceClient";
import { getCurrentUser } from "@/lib/auth/session";

export default async function AdminMaintenancePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Maintenance & Reconciliation">
      <MaintenanceClient />
    </AdminShell>
  );
}
