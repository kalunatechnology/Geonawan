"use client";

import React, { useEffect, useState } from "react";
import { Eye, Image as ImageIcon, Loader2, Plus, Trash2 } from "lucide-react";
import MediaSelectorModal, {
  type MediaItemDTO,
} from "@/components/media/MediaSelectorModal";

interface TimelineItem {
  id: string;
  year: string;
  label: string;
  description: string | null;
  sortOrder: number;
  mediaId: string | null;
  mediaUrls?: { thumbnail?: string; medium?: string } | null;
}

export default function TimelineManagerClient() {
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [year, setYear] = useState("1965");
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [media, setMedia] = useState<MediaItemDTO | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/timeline");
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
    setYear("1965");
    setLabel("");
    setDescription("");
    setSortOrder(items.length + 1);
    setMedia(null);
    setMediaPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        year,
        label,
        description: description || null,
        sortOrder: Number(sortOrder) || 0,
        mediaId: media?.id || null,
      };
      const res = await fetch(
        editingId ? `/api/cms/timeline/${editingId}` : "/api/cms/timeline",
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

  const handleEdit = (item: TimelineItem) => {
    setEditingId(item.id);
    setYear(item.year);
    setLabel(item.label);
    setDescription(item.description || "");
    setSortOrder(item.sortOrder);
    setMedia(
      item.mediaId
        ? ({ id: item.mediaId } as unknown as MediaItemDTO)
        : null
    );
    setMediaPreview(
      item.mediaUrls?.thumbnail || item.mediaUrls?.medium || null
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus entri perjalanan hidup ini?")) return;
    await fetch(`/api/cms/timeline/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-black/10 bg-white p-6 lg:col-span-5"
      >
        <h2 className="text-lg font-bold text-[#0D0D0D]">
          {editingId ? "Edit Perjalanan Hidup" : "Tambah Timeline Perjalanan Hidup"}
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Tahun
            </label>
            <input
              type="text"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="1965"
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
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
            Judul / Label Timeline
          </label>
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Contoh: AWAL PERJALANAN"
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-[#565656] uppercase">
            Deskripsi
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#565656] uppercase">
            Foto Timeline (700×400 WebP dari Media Library)
          </label>
          <div className="mt-2 flex items-center gap-3">
            {mediaPreview && (
              <img
                src={mediaPreview}
                alt="Foto"
                className="h-14 w-20 rounded object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => setSelectorOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-black/20 px-3 py-2 text-xs font-semibold hover:bg-black/5"
            >
              <ImageIcon className="h-4 w-4" />
              {media ? "Ganti Foto" : "Pilih Foto"}
            </button>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#355143] px-4 py-2 text-sm font-semibold text-white hover:bg-[#283f33]"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Timeline"}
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
        {/* LIVE WEBSITE PREVIEW REAL-TIME (/about Timeline) */}
        <div className="overflow-hidden rounded-xl border border-black/15 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-black/10 bg-[#F7F7F7] px-4 py-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#355143]">
              <Eye className="h-3.5 w-3.5" />
              Live Preview Halaman /about — Perjalanan Hidup Goen
            </span>
          </div>
          <div className="grid grid-cols-12 items-center gap-6 bg-black p-6 text-[#F7F7F7]">
            <div className="col-span-5">
              <p className="text-3xl font-bold text-white">{year || "1965"}</p>
              <p className="mt-2 text-sm font-medium tracking-wide text-white/90 uppercase">
                {label || "JUDUL TIMELINE"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                {description || "Deskripsi perjalanan hidup akan tampil di sini..."}
              </p>
            </div>
            <div className="col-span-7">
              <div className="aspect-[700/400] w-full overflow-hidden bg-[#D9D9D9]">
                <img
                  src={
                    media?.urls?.variants?.medium ||
                    media?.urls?.variants?.thumbnail ||
                    media?.urls?.original ||
                    "/images/design/article-page-image1_7_1855-ada58b.webp"
                  }
                  alt="Preview Timeline"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#565656]">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat timeline...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-black/10 bg-white p-8 text-center text-sm text-[#565656]">
            Belum ada timeline Perjalanan Hidup.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-black/10 bg-white p-4"
            >
              <div className="flex items-center gap-4">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-[#D9D9D9]">
                  {item.mediaUrls?.thumbnail && (
                    <img
                      src={item.mediaUrls.thumbnail}
                      alt={item.label}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#355143]">{item.year}</p>
                  <h3 className="font-bold text-[#0D0D0D]">{item.label}</h3>
                  {item.description && (
                    <p className="line-clamp-1 text-xs text-[#565656]">
                      {item.description}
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
        onSelect={(selected) => {
          const m = selected[0] ?? null;
          setMedia(m);
          setMediaPreview(
            m
              ? m.urls.variants.thumbnail ||
                  Object.values(m.urls.variants)[0] ||
                  m.urls.original
              : null
          );
          setSelectorOpen(false);
        }}
      />
    </div>
  );
}
