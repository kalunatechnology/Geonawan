import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import SectionPageJsonLd from "@/components/seo/SectionPageJsonLd";
import SiteNavbar from "@/components/layout/SiteNavbar";
import ContactForm from "@/components/public/ContactForm";
import NewsletterBand from "@/components/layout/NewsletterBand";
import SiteFooter from "@/components/layout/SiteFooter";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Hubungi Goenawan Permadi untuk korespondensi redaksi, undangan diskusi publik, wawancara media, dan kolaborasi penulisan.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white text-[#1E1E1E]">
      <SectionPageJsonLd
        id="contact-page-schema"
        path="/contact"
        title="Contact"
        description="Hubungi Goenawan Permadi untuk korespondensi redaksi, undangan diskusi publik, wawancara media, dan kolaborasi penulisan."
        pageType="ContactPage"
        breadcrumbs={[
          { name: "Beranda", href: "/" },
          { name: "Contact", href: "/contact" },
        ]}
      />
      <SiteNavbar variant="white" />

      <main className="mm-scroll-content bg-white">
        {/* SECTION 1: SPLIT CONTACT (contact-page-full.png) */}
        <section className="bg-white py-16 lg:py-28">
          <div className="mx-auto grid max-w-[1760px] grid-cols-1 gap-16 px-6 lg:grid-cols-12 lg:px-14">
            <div data-reveal="" className="lg:col-span-5 lg:pt-12">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1E1E1E] sm:text-5xl">
              Terima kasih atas ketertarikan anda untuk menghubungi Goenawan
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[#565656]">
              Anda bisa mengirimkan pesan menggunakan formulir di samping atau
              email kami langsung melalui
            </p>
          </div>

            <div
              data-reveal=""
              style={{ "--reveal-delay": "100ms" } as React.CSSProperties}
              className="lg:col-span-7"
            >
              <h2 className="mb-8 text-2xl font-bold text-[#1E1E1E] sm:text-3xl">
                Contact Us
              </h2>
              <ContactForm />
            </div>
          </div>
        </section>

        <NewsletterBand theme="monochrome" authorLabel="Goenawan" />
      </main>
      <SiteFooter theme="monochrome" />
    </div>
  );
}
