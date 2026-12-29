"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  Image as ImageIcon,
  Loader2,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import MediaSelectorModal, {
  type MediaItemDTO,
} from "@/components/media/MediaSelectorModal";

interface WorkItem {
  id: string;
  title: string;
  slug: string;
  year: string;
  category: string;
  summary: string | null;
  ratingLabel: string | null;
  externalUrl: string | null;
  isPrimary: boolean;
  sortOrder: number;
  coverMediaId: string | null;
  coverMediaUrls?: { thumbnail?: string; medium?: string; original?: string } | null;
}

export default function WorksManagerClient() {
  const [items, setItems] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("2020");
  const [category, setCategory] = useState("BUKU");
  const [summary, setSummary] = useState("");
  const [ratingLabel, setRatingLabel] = useState("4.8 di Google Books");
  const [externalUrl, setExternalUrl] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);
  const [coverMedia, setCoverMedia] = useState<MediaItemDTO | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/works");
      if (res.ok) {
        const d = await res.json();
        setItems(d.items || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setYear("2020");
    setCategory("BUKU");
    setSummary("");
    setRatingLabel("4.8 di Google Books");
    setExternalUrl("");
    setIsPrimary(false);
    setSortOrder(items.length + 1);
    setCoverMedia(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        year,
        category,
        summary: summary || null,
        ratingLabel: ratingLabel || null,
        externalUrl: externalUrl || null,
        isPrimary,
        sortOrder: Number(sortOrder) || 0,
        coverMediaId: coverMedia?.id || null,
      };
      const res = await fetch(
        editingId ? `/api/cms/works/${editingId}` : "/api/cms/works",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        resetForm();
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: WorkItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setYear(item.year);
    setCategory(item.category);
    setSummary(item.summary || "");
    setRatingLabel(item.ratingLabel || "4.8 di Google Books");
    setExternalUrl(item.externalUrl || "");
    setIsPrimary(item.isPrimary);
    setSortOrder(item.sortOrder);
    setCoverMedia(
      item.coverMediaId
        ? ({
            id: item.coverMediaId,
            urls: {
              original: item.coverMediaUrls?.original || "",
              variants: Object.fromEntries(
                Object.entries({
                  thumbnail: item.coverMediaUrls?.thumbnail,
                  medium: item.coverMediaUrls?.medium,
                }).filter((entry): entry is [string, string] => Boolean(entry[1]))
              ),
            },
          } as MediaItemDTO)
        : null
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus karya ini?")) return;
    await fetch(`/api/cms/works/${id}`, { method: "DELETE" });
    await load();
  };

  const coverThumb =
    coverMedia?.urls?.variants?.thumbnail || coverMedia?.urls?.original || null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-black/10 bg-white p-6 lg:col-span-5"
      >
        <h2 className="text-lg font-bold text-[#0D0D0D]">
          {editingId ? "Edit Karya / Buku" : "Tambah Karya / Buku Baru"}
        </h2>

        <div>
          <label className="text-xs font-semibold text-[#565656] uppercase">
            Judul Karya / Buku
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Konsultan Media Jawa Tengah"
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Tahun
            </label>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            >
              <option value="BUKU">BUKU</option>
              <option value="ESAI">ESAI</option>
              <option value="PROYEK">PROYEK</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Urutan
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#565656] uppercase">
            Deskripsi Ringkas
          </label>
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Label Rating
            </label>
            <input
              type="text"
              value={ratingLabel}
              onChange={(e) => setRatingLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Tautan Eksternal / Buku
            </label>
            <input
              type="text"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-[#0D0D0D]">
          <input
            type="checkbox"
            checked={isPrimary}
            onChange={(e) => setIsPrimary(e.target.checked)}
          />
          Jadikan Karya Utama (tampil di Hero `/karya`)
        </label>

        <div>
          <label className="block text-xs font-semibold text-[#565656] uppercase">
            Cover Karya (WebP dari Media Library)
          </label>
          <div className="mt-2 flex items-center gap-3">
            {coverThumb && (
              <img
                src={coverThumb}
                alt={coverMedia?.metadata?.altText || "Cover"}
                className="h-16 w-16 rounded object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => setSelectorOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-black/20 px-3 py-2 text-xs font-semibold hover:bg-black/5"
            >
              <ImageIcon className="h-4 w-4" />
              {coverMedia ? "Ganti Cover" : "Pilih dari Media Library"}
            </button>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#355143] px-4 py-2 text-sm font-semibold text-white hover:bg-[#283f33] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Karya"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-black/20 px-4 py-2 text-sm"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4 lg:col-span-7">
        {/* LIVE WEBSITE PREVIEW REAL-TIME (/karya) */}
        <div className="overflow-hidden rounded-xl border border-black/15 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-black/10 bg-[#F7F7F7] px-4 py-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#355143]">
              <Eye className="h-3.5 w-3.5" />
              Live Preview Halaman /karya ({isPrimary ? "Hero Karya Utama" : "Daftar Semua Karya"})
            </span>
          </div>

          {isPrimary ? (
            <div className="grid grid-cols-12 items-center gap-5 bg-white p-6 text-[#0D0D0D]">
              <div className="col-span-7">
                <h3 className="text-2xl font-semibold tracking-[-0.035em]">
                  {title || "Judul Karya Utama"}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#565656]">
                  {summary || "Deskripsi ringkas karya akan tampil di sini..."}
                </p>
                <div className="mt-4 flex flex-col items-start gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-black px-3 py-1.5 text-[10px] font-bold text-white uppercase">
                    LIHAT KARYA <ArrowRight className="h-3 w-3" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black px-3.5 py-1 text-[10px] font-bold text-white">
                    ★★★★★ {ratingLabel || "4.8 di Google Books"}
                  </span>
                </div>
              </div>
              <div className="col-span-5 aspect-[633/656] overflow-hidden bg-[#D9D9D9]">
                <img
                  src={
                    coverMedia?.urls?.variants?.medium ||
                    coverMedia?.urls?.variants?.thumbnail ||
                    coverMedia?.urls?.original ||
                    "/images/design/article-page-image1_7_1855-ada58b.webp"
                  }
                  alt="Preview Cover"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 items-center gap-5 bg-[#252525] p-6 text-[#F7F7F7]">
              <div className="col-span-5 aspect-[633/656] overflow-hidden bg-[#D9D9D9]">
                <img
                  src={
                    coverMedia?.urls?.variants?.medium ||
                    coverMedia?.urls?.variants?.thumbnail ||
                    coverMedia?.urls?.original ||
                    "/images/design/article-page-image1_7_1855-ada58b.webp"
                  }
                  alt="Preview Cover"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="col-span-7">
                <p className="text-xs font-medium text-white/75">{year || "2020"}</p>
                <h3 className="mt-1 text-xl font-bold text-white">
                  {title || "Judul Karya"}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/75">
                  {summary || "Deskripsi ringkas karya akan tampil di sini..."}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black px-3 py-1 text-[10px] font-bold text-white">
                    ★★★★★ {ratingLabel || "4.8 di Google Books"}
                  </span>
                  <span className="inline-flex items-center gap-1 border border-white px-3 py-1 text-[10px] font-bold text-white uppercase">
                    LIHAT KARYA <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#565656]">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat daftar karya...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-black/10 bg-white p-8 text-center text-sm text-[#565656]">
            Belum ada data Karya/Buku. Tambahkan melalui formulir di samping.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-black/10 bg-white p-4"
            >
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-[#D9D9D9]">
                  {item.coverMediaUrls?.thumbnail ? (
                    <img
                      src={item.coverMediaUrls.thumbnail}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#355143]">
                      {item.year} • {item.category}
                    </span>
                    {item.isPrimary && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        <Star className="h-3 w-3 fill-amber-600" /> KARYA UTAMA
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-[#0D0D0D]">{item.title}</h3>
                  {item.summary && (
                    <p className="line-clamp-1 text-xs text-[#565656]">
                      {item.summary}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <MediaSelectorModal
        open={selectorOpen}
        onClose={() => setSelectorOpen(false)}
        onSelect={(media) => {
          setCoverMedia(media[0] ?? null);
          setSelectorOpen(false);
        }}
      />
    </div>
  );
}
