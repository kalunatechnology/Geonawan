import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";
import UsersManagerClient from "@/components/cms/UsersManagerClient";

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "ADMIN") redirect("/admin");

  return (
    <AdminShell title="Pengguna & Keamanan Akses">
      <UsersManagerClient />
    </AdminShell>
  );
}
