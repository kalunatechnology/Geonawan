import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";
import TimelineManagerClient from "@/components/cms/TimelineManagerClient";

export default async function AdminTimelinePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Perjalanan Hidup (About Timeline)">
      <TimelineManagerClient />
    </AdminShell>
  );
}
