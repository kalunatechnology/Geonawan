"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Loader2,
  Save,
  Star,
} from "lucide-react";
import { dpopFetch } from "@/lib/auth/dpop-client";
import type { SiteContentConfig } from "@/lib/cms/site-config";

export default function SiteContentClient({
  initialTab = "hero",
}: {
  initialTab?: "hero" | "quotes" | "footer";
}) {
  const [config, setConfig] = useState<SiteContentConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"hero" | "quotes" | "footer">(initialTab);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/cms/site-config");
        const data = await res.json();
        if (res.ok && data.config) setConfig(data.config);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const updateField = (key: keyof SiteContentConfig, value: string) => {
    setConfig((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await dpopFetch("/api/cms/site-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan pengaturan");
      setConfig(data.config);
      setNotice(
        "Pengaturan konten situs berhasil disimpan dan langsung aktif di website."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-[#565656]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memuat pengaturan
        situs...
      </div>
    );
  }

  const previewSocials = [
    { label: "Facebook", href: config.socialFacebook },
    { label: "Youtube", href: config.socialYoutube },
    { label: "Instagram", href: config.socialInstagram },
    { label: "X", href: config.socialX },
    { label: "LinkedIn", href: config.socialLinkedin },
  ].filter((s) => Boolean(s.href));

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Tab Navigation & Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "hero", label: "Hero, Rating & Statistik" },
            { id: "quotes", label: "Quote Halaman" },
            { id: "footer", label: "Footer Quick Links & Social Media" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as "hero" | "quotes" | "footer")}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? "bg-[#355143] text-white"
                  : "bg-white text-[#565656] hover:bg-black/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#355143] px-5 py-2.5 text-xs font-bold text-white uppercase hover:bg-[#273D32] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Split Layout: Left Editor Form (6 col) + Right Live Rendered Website Preview (6 col) */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* LEFT: EDITOR INPUTS */}
        <div className="xl:col-span-6">
          {tab === "hero" && (
            <div className="grid grid-cols-1 gap-5 rounded-xl border border-black/10 bg-white p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Nama / Judul Hero Homepage
                </label>
                <input
                  type="text"
                  value={config.heroTitle}
                  onChange={(e) => updateField("heroTitle", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Bio Singkat Hero
                </label>
                <textarea
                  rows={3}
                  value={config.heroBio}
                  onChange={(e) => updateField("heroBio", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Tagline Motto Hero
                </label>
                <input
                  type="text"
                  value={config.heroMotto}
                  onChange={(e) => updateField("heroMotto", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Badge Rating Karya
                </label>
                <input
                  type="text"
                  value={config.ratingLabel}
                  onChange={(e) => updateField("ratingLabel", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Angka Statistik 1 (mis. 20k)
                </label>
                <input
                  type="text"
                  value={config.statCopiesValue}
                  onChange={(e) =>
                    updateField("statCopiesValue", e.target.value)
                  }
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Label Statistik 1
                </label>
                <input
                  type="text"
                  value={config.statCopiesLabel}
                  onChange={(e) =>
                    updateField("statCopiesLabel", e.target.value)
                  }
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Angka Statistik 2 (mis. 85+)
                </label>
                <input
                  type="text"
                  value={config.statProjectsValue}
                  onChange={(e) =>
                    updateField("statProjectsValue", e.target.value)
                  }
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#565656] uppercase">
                  Label Statistik 2
                </label>
                <input
                  type="text"
                  value={config.statProjectsLabel}
                  onChange={(e) =>
                    updateField("statProjectsLabel", e.target.value)
                  }
                  className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm focus:border-[#355143] focus:outline-none"
                />
              </div>
            </div>
          )}

          {tab === "quotes" && (
            <div className="space-y-6 rounded-xl border border-black/10 bg-white p-6">
              <div className="space-y-4">
                <p className="text-xs font-bold text-[#355143] uppercase">
                  1. Bagian About di Homepage
                </p>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Teks Quote
                  </label>
                  <input
                    type="text"
                    value={config.homeAboutQuote}
                    onChange={(e) =>
                      updateField("homeAboutQuote", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Subjudul
                  </label>
                  <input
                    type="text"
                    value={config.homeAboutSubtitle}
                    onChange={(e) =>
                      updateField("homeAboutSubtitle", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-black/10 pt-5">
                <p className="text-xs font-bold text-[#355143] uppercase">
                  2. Bagian Quote Bawah Halaman About
                </p>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Teks Quote
                  </label>
                  <input
                    type="text"
                    value={config.aboutCtaQuote}
                    onChange={(e) =>
                      updateField("aboutCtaQuote", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Subjudul
                  </label>
                  <input
                    type="text"
                    value={config.aboutCtaSubtitle}
                    onChange={(e) =>
                      updateField("aboutCtaSubtitle", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-black/10 pt-5">
                <p className="text-xs font-bold text-[#355143] uppercase">
                  3. Bagian Quote Bawah Halaman Principle
                </p>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Teks Quote
                  </label>
                  <input
                    type="text"
                    value={config.principleCtaQuote}
                    onChange={(e) =>
                      updateField("principleCtaQuote", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Subjudul
                  </label>
                  <input
                    type="text"
                    value={config.principleCtaSubtitle}
                    onChange={(e) =>
                      updateField("principleCtaSubtitle", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "footer" && (
            <div className="space-y-6 rounded-xl border border-black/10 bg-white p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Label Quick Link 1
                  </label>
                  <input
                    type="text"
                    value={config.quickLink1Label}
                    onChange={(e) =>
                      updateField("quickLink1Label", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    URL Quick Link 1
                  </label>
                  <input
                    type="text"
                    value={config.quickLink1Href}
                    onChange={(e) =>
                      updateField("quickLink1Href", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    Label Quick Link 2
                  </label>
                  <input
                    type="text"
                    value={config.quickLink2Label}
                    onChange={(e) =>
                      updateField("quickLink2Label", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#565656] uppercase">
                    URL Quick Link 2
                  </label>
                  <input
                    type="text"
                    value={config.quickLink2Href}
                    onChange={(e) =>
                      updateField("quickLink2Href", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-black/10 pt-5">
                <h3 className="mb-4 text-xs font-bold text-[#355143] uppercase">
                  Tautan Social Media Footer
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { key: "socialFacebook", label: "Facebook URL" },
                    { key: "socialYoutube", label: "YouTube URL" },
                    { key: "socialInstagram", label: "Instagram URL" },
                    { key: "socialX", label: "X (Twitter) URL" },
                    { key: "socialLinkedin", label: "LinkedIn URL" },
                  ].map((s) => (
                    <div key={s.key}>
                      <label className="text-xs font-bold text-[#565656] uppercase">
                        {s.label}
                      </label>
                      <input
                        type="text"
                        value={config[s.key as keyof SiteContentConfig]}
                        onChange={(e) =>
                          updateField(
                            s.key as keyof SiteContentConfig,
                            e.target.value
                          )
                        }
                        placeholder="https://..."
                        className="mt-1.5 w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: LIVE RENDERED WEBSITE PREVIEW */}
        <div className="space-y-4 xl:sticky xl:top-20 xl:col-span-6">
          <div className="overflow-hidden rounded-xl border border-black/15 bg-white shadow-sm">
            {/* Browser Mockup Top Bar */}
            <div className="flex items-center justify-between border-b border-black/10 bg-[#F7F7F7] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#355143]">
                <Eye className="h-4 w-4" />
                <span>Live Preview Website (Real-Time)</span>
              </div>
              <span className="rounded bg-black/5 px-2 py-0.5 font-mono text-[10px] text-[#565656]">
                {tab === "hero"
                  ? "goenawanpermadi.com /"
                  : tab === "quotes"
                    ? "Sections: Home, About & Principle"
                    : "Component: SiteFooter"}
              </span>
            </div>

            {/* RENDERED PREVIEW: TAB HERO */}
            {tab === "hero" && (
              <div className="divide-y divide-black/10">
                {/* Preview Hero */}
                <div className="relative overflow-hidden bg-[#444] p-6 text-white">
                  <img
                    src="/images/design/homepage-image0_1_50-9c4887.webp"
                    alt="Hero Preview"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-black/35" />
                  <div className="relative z-10 max-w-md space-y-2.5 py-4">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white font-serif text-xs font-black text-[#0D0D0D]">
                      GP
                    </span>
                    <h3 className="text-3xl font-bold leading-tight tracking-tight text-white">
                      {config.heroTitle || "Goenawan Permadi"}
                    </h3>
                    <p className="text-xs leading-relaxed text-white/90">
                      {config.heroBio}
                    </p>
                    <p className="pt-1 text-[11px] font-medium tracking-[0.08em] text-white/95 uppercase">
                      {config.heroMotto}
                    </p>
                  </div>
                </div>

                {/* Preview KARYA GOENAWAN + Rating + Stats */}
                <div className="bg-[#252525] px-6 py-10 text-center text-[#F7F7F7]">
                  <div className="flex items-center justify-center gap-2">
                    <span className="inline-block -rotate-1 bg-white px-2.5 py-0.5 text-lg font-extrabold text-[#252525]">
                      KARYA
                    </span>
                    <span className="text-lg font-extrabold text-white">
                      GOENAWAN
                    </span>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#0D0D0D]">
                    <span className="flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star
                          key={i}
                          className="h-3 w-3 fill-[#252525] text-[#252525]"
                        />
                      ))}
                    </span>
                    <span>{config.ratingLabel}</span>
                  </div>

                  <div className="mt-5 flex items-center justify-center gap-8">
                    <div className="flex items-center gap-2 text-left">
                      <span className="text-2xl font-bold text-white">
                        {config.statCopiesValue}
                      </span>
                      <span className="max-w-[76px] text-[9px] leading-tight text-white/75 uppercase">
                        {config.statCopiesLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-left">
                      <span className="text-2xl font-bold text-white">
                        {config.statProjectsValue}
                      </span>
                      <span className="max-w-[76px] text-[9px] leading-tight text-white/75 uppercase">
                        {config.statProjectsLabel}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* RENDERED PREVIEW: TAB QUOTES */}
            {tab === "quotes" && (
              <div className="divide-y divide-white/10">
                {/* 1. Home About Quote */}
                <div className="grid grid-cols-12 items-center gap-4 bg-black p-6 text-white">
                  <div className="col-span-7">
                    <p className="text-[11px] font-bold text-white/80">About</p>
                    <h4 className="mt-2 text-xl font-bold leading-tight uppercase">
                      &ldquo;{config.homeAboutQuote}&rdquo;
                    </h4>
                    <p className="mt-2 text-[10px] tracking-[0.1em] text-white/75 uppercase">
                      {config.homeAboutSubtitle}
                    </p>
                    <div className="mt-4 flex gap-2">
                      <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1.5 text-[9px] font-bold text-black uppercase">
                        BACA CERITA SAYA <ArrowRight className="h-2.5 w-2.5" />
                      </span>
                      <span className="inline-flex items-center gap-1 border border-white px-2.5 py-1.5 text-[9px] font-bold text-white uppercase">
                        PRINSIP SAYA <ArrowRight className="h-2.5 w-2.5" />
                      </span>
                    </div>
                  </div>
                  <div className="col-span-5 aspect-square overflow-hidden bg-white">
                    <img
                      src="/images/design/article-page-image1_7_1855-ada58b.webp"
                      alt="About Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {/* 2. About CTA Quote */}
                <div className="bg-[#252525] p-6 text-white">
                  <p className="mb-1 text-[10px] font-bold tracking-widest text-white/40 uppercase">
                    Halaman /about
                  </p>
                  <h4 className="text-2xl font-bold leading-tight uppercase">
                    &ldquo;{config.aboutCtaQuote}&rdquo;
                  </h4>
                  <p className="mt-2 text-xs tracking-wide text-white/85 uppercase">
                    {config.aboutCtaSubtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-[10px] font-bold text-black uppercase">
                    LIHAT KARYA GOENAWAN <ArrowRight className="h-3 w-3" />
                  </span>
                </div>

                {/* 3. Principle CTA Quote */}
                <div className="bg-[#252525] p-6 text-white">
                  <p className="mb-1 text-[10px] font-bold tracking-widest text-white/40 uppercase">
                    Halaman /principle
                  </p>
                  <h4 className="text-2xl font-bold leading-tight uppercase">
                    {config.principleCtaQuote}
                  </h4>
                  <p className="mt-2 text-xs tracking-wide text-white/85 uppercase">
                    {config.principleCtaSubtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-[10px] font-bold text-black uppercase">
                    LIHAT KARYA GOEN <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            )}

            {/* RENDERED PREVIEW: TAB FOOTER */}
            {tab === "footer" && (
              <div className="bg-black p-7 text-[#F7F7F7]">
                <div className="grid grid-cols-12 items-center gap-5">
                  <div className="col-span-4 space-y-4">
                    <div>
                      <p className="text-[8px] font-bold tracking-[0.2em] text-white/45 uppercase">
                        TENTANG
                      </p>
                      <p className="mt-1 text-sm font-bold">Kisah Saya</p>
                      <p className="text-sm font-bold">Prinsipil</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-bold tracking-[0.2em] text-white/45 uppercase">
                        KARYA
                      </p>
                      <p className="mt-1 text-sm font-bold">Buku</p>
                      <p className="text-sm font-bold">Artikel</p>
                      <p className="text-sm font-bold">Berita</p>
                    </div>
                    <div className="space-y-1.5 pt-1 text-sm font-bold">
                      <p>Contact</p>
                      {config.quickLink1Label && (
                        <p className="underline decoration-white/40 underline-offset-4">
                          {config.quickLink1Label}
                        </p>
                      )}
                      {config.quickLink2Label && (
                        <p className="underline decoration-white/40 underline-offset-4">
                          {config.quickLink2Label}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="col-span-4">
                    <div className="aspect-[3/4] w-full overflow-hidden bg-[#D9D9D9]">
                      <img
                        src="/images/design/article-page-image1_7_1855-ada58b.webp"
                        alt="Potret Footer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="col-span-4 pl-2">
                    <p className="text-[8px] font-bold tracking-[0.2em] text-white/45 uppercase">
                      SOCIAL MEDIA
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm font-bold">
                      {previewSocials.length === 0 ? (
                        <li className="text-xs font-normal text-white/45">
                          (Belum ada URL diisi)
                        </li>
                      ) : (
                        previewSocials.map((s) => (
                          <li
                            key={s.label}
                            className="flex items-center gap-1 text-white/90"
                          >
                            <span>{s.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
