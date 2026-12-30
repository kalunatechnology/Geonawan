import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildPageMetadata } from "@/lib/seo";
import SectionPageJsonLd from "@/components/seo/SectionPageJsonLd";
import SiteNavbar from "@/components/layout/SiteNavbar";
import NewsletterForm from "@/components/public/NewsletterForm";
import FloatingCollageCta from "@/components/layout/FloatingCollageCta";
import NewsletterBand from "@/components/layout/NewsletterBand";
import SiteFooter from "@/components/layout/SiteFooter";

export const metadata: Metadata = buildPageMetadata({
  title: "Newsletter",
  description:
    "Berlangganan surat pemikiran pekanan dan telusuri arsip blog Goenawan Permadi bersama pembaca setia setiap minggu.",
  path: "/newsletter",
});

export const dynamic = "force-dynamic";

export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const articles = await prisma.article
    .findMany({
      where: {
        status: "PUBLISHED",
        kind: "BLOG",
        ...(q ? { title: { contains: q } } : {}),
      },
      select: { id: true, slug: true, title: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 20,
    })
    .catch(() => []);

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SectionPageJsonLd
        id="newsletter-page-schema"
        path="/newsletter"
        title="Newsletter"
        description="Berlangganan surat pemikiran pekanan dan telusuri arsip blog Goenawan Permadi bersama pembaca setia setiap minggu."
        pageType="CollectionPage"
        breadcrumbs={[
          { name: "Beranda", href: "/" },
          { name: "Newsletter", href: "/newsletter" },
        ]}
      />
      <SiteNavbar variant="white" />

      {/* SECTION 1: HERO PUTIH */}
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1760px] grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:px-14">
          <div className="lg:col-span-6">
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-[#0D0D0D] sm:text-6xl">
              Berlangganan
              <br />
              Newsletter
              <br />
              Goenawan
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[#565656]">
              Berlangganan untuk selalu dapatkan tulisan dan karya terbaru
              bersama dengan 100+ pembaca pekanan lainnya
            </p>

            <div className="mt-6 max-w-[638px]">
              <NewsletterForm />
            </div>
          </div>

          <div className="lg:col-span-6 lg:flex lg:justify-end">
            <div className="aspect-[683/772] w-full max-w-[620px] overflow-hidden bg-[#D9D9D9]">
              <img
                src="/images/design/article-page-image1_7_1855-ada58b.webp"
                alt="Newsletter Goenawan"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: HITAM — DAFTAR BLOG NYATA DARI CMS */}
      <section className="bg-black py-20 text-[#F7F7F7] lg:py-28">
        <div className="mx-auto max-w-[1760px] px-6 lg:px-14">
          <div className="flex flex-col justify-between gap-6 pb-8 sm:flex-row sm:items-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Blog ({articles.length})
            </h2>

            <form
              action="/newsletter"
              method="GET"
              className="relative w-full sm:w-[278px]"
            >
              <input
                type="text"
                name="q"
                defaultValue={q ?? ""}
                placeholder="Cari Blog"
                style={{ height: "54px" }}
                className="w-full rounded-full border border-black bg-[#F7F7F7] pl-5 pr-12 text-sm text-[#0D0D0D] placeholder:text-[#565656] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Cari Blog"
                className="absolute right-5 top-1/2 -translate-y-1/2 text-black"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {articles.length === 0 ? (
            <div className="border-y border-white/20 py-14 text-center text-sm text-[#F7F7F7]/70">
              Belum ada edisi Blog yang dipublikasikan. Buat postingan dengan
              jenis <strong>Blog</strong> melalui{" "}
              <Link href="/admin/articles/new" className="underline text-white">
                CMS Admin
              </Link>
              .
            </div>
          ) : (
            <div className="divide-y divide-white/20 border-y border-white/20">
              {articles.map((item) => (
                <Link
                  key={item.id}
                  href={`/articles/${item.slug}`}
                  className="flex flex-col gap-3 py-7 transition hover:bg-white/5 sm:flex-row sm:items-center sm:gap-12"
                >
                  <span className="w-28 shrink-0 text-xs font-medium tracking-wider text-[#F7F7F7]/70 uppercase">
                    {item.publishedAt
                      ? new Date(item.publishedAt)
                          .toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                          .toUpperCase()
                      : ""}
                  </span>
                  <span className="text-2xl font-bold text-white sm:text-3xl">
                    {item.title}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <FloatingCollageCta />
      <NewsletterBand theme="monochrome" authorLabel="Goenawan" />
      <SiteFooter theme="monochrome" />
    </div>
  );
}
