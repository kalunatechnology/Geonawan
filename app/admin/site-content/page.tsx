import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";
import SiteContentClient from "@/components/cms/SiteContentClient";

export const dynamic = "force-dynamic";

export default async function AdminSiteContentPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const { tab } = await searchParams;
  const initialTab: "hero" | "quotes" | "footer" =
    tab === "quotes" ? "quotes" : tab === "footer" ? "footer" : "hero";

  const pageTitle =
    initialTab === "quotes"
      ? "Quote Halaman"
      : initialTab === "footer"
        ? "Social Media & Footer"
        : "Hero & Statistik Situs";

  return (
    <AdminShell title={pageTitle}>
      <SiteContentClient initialTab={initialTab} />
    </AdminShell>
  );
}
