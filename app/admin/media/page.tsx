import AdminShell from "@/components/admin/AdminShell";
import MediaLibraryClient from "@/components/media/MediaLibraryClient";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function AdminMediaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  return (
    <AdminShell title="Centralized Media Library">
      <MediaLibraryClient />
    </AdminShell>
  );
}
