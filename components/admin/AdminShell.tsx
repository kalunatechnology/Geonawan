"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  ChevronRight,
  Compass,
  ExternalLink,
  FileText,
  FolderTree,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Quote,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";

const NAV_GROUPS = [
  {
    label: "Utama",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/articles", label: "Artikel & Blog", icon: FileText },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon },
    ],
  },
  {
    label: "Konten Website",
    items: [
      { href: "/admin/works", label: "Karya & Buku", icon: BookOpen },
      { href: "/admin/timeline", label: "Perjalanan Hidup", icon: History },
      { href: "/admin/principles", label: "Prinsipil", icon: Compass },
      { href: "/admin/taxonomy", label: "Kategori & Tag", icon: FolderTree },
      {
        href: "/admin/site-content?tab=hero",
        label: "Hero & Statistik",
        icon: SlidersHorizontal,
      },
      {
        href: "/admin/site-content?tab=quotes",
        label: "Quote Halaman",
        icon: Quote,
      },
      {
        href: "/admin/site-content?tab=footer",
        label: "Social Media & Footer",
        icon: Share2,
      },
    ],
  },
  {
    label: "ERP & Sistem",
    items: [
      {
        href: "/admin/organization",
        label: "Organisasi & Divisi",
        icon: Building2,
      },
      { href: "/admin/users", label: "Pengguna & Akses", icon: Users },
      { href: "/admin/maintenance", label: "Reconciliation", icon: ShieldCheck },
    ],
  },
];

export default function AdminShell({
  children,
  title,
  actions,
}: {
  children: React.ReactNode;
  title: string;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const renderNav = (onNavigate?: () => void) => (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[10px] font-bold tracking-[0.18em] text-white/40 uppercase">
            {group.label}
          </p>
          <div className="mt-2 space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const baseHref = item.href.split("?")[0];
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : item.href.includes("?")
                    ? pathname === baseHref &&
                      ((item.href.endsWith("tab=hero") &&
                        title.includes("Hero")) ||
                        (item.href.endsWith("tab=quotes") &&
                          title.includes("Quote")) ||
                        (item.href.endsWith("tab=footer") &&
                          title.includes("Social Media")))
                    : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                    active
                      ? "bg-[#355143] text-white shadow-xs"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-white" : "text-white/50 group-hover:text-white"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F5F5] text-[#0D0D0D]">
      {/* Desktop Sidebar (#0D0D0D Premium Editorial SaaS) */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#0D0D0D] text-[#F7F7F7] lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-serif text-sm font-black text-[#0D0D0D]">
              GP
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                Goenawan CMS
              </p>
              <p className="text-[11px] text-white/50">Enterprise Content Hub</p>
            </div>
          </Link>
        </div>

        {renderNav()}

        <div className="space-y-1.5 border-t border-white/10 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <span>Lihat Website Publik</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-red-300/90 transition hover:bg-red-500/15 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-[#0D0D0D] text-[#F7F7F7]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <span className="text-sm font-bold text-white">Goenawan CMS</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1 text-white/70 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-black/10 bg-white/95 px-5 py-3.5 backdrop-blur-sm lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu sidebar"
              className="rounded-lg p-1.5 text-[#0D0D0D] hover:bg-black/5 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="hidden items-center gap-1.5 text-[11px] font-medium text-[#565656] sm:flex">
                <Link href="/admin" className="hover:text-[#355143]">
                  CMS
                </Link>
                <ChevronRight className="h-3 w-3" />
                <span className="text-[#0D0D0D]">{title}</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight text-[#0D0D0D] sm:text-xl">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {actions}
            <Link
              href="/admin/articles/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#355143] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#273D32]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tulis Konten</span>
            </Link>
          </div>
        </header>

        <main className="cms-animate-in flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
