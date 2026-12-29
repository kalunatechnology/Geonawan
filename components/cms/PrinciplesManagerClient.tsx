"use client";

import React, { useEffect, useState } from "react";
import { Eye, Loader2, Plus, Trash2 } from "lucide-react";

interface PrincipleDTO {
  id: string;
  title: string;
  summary: string;
  showOnAbout: boolean;
  sortOrder: number;
}

export default function PrinciplesManagerClient() {
  const [items, setItems] = useState<PrincipleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [showOnAbout, setShowOnAbout] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/principles");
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
    setSummary("");
    setShowOnAbout(true);
    setSortOrder(items.length + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        summary,
        showOnAbout,
        sortOrder: Number(sortOrder) || 0,
      };
      const res = await fetch(
        editingId ? `/api/cms/principles/${editingId}` : "/api/cms/principles",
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

  const handleEdit = (item: PrincipleDTO) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setShowOnAbout(item.showOnAbout);
    setSortOrder(item.sortOrder);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus prinsip ini?")) return;
    await fetch(`/api/cms/principles/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-black/10 bg-white p-6 lg:col-span-5"
      >
        <h2 className="text-lg font-bold text-[#0D0D0D]">
          {editingId ? "Edit Prinsipil" : "Tambah Prinsipil Baru"}
        </h2>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Judul Poin
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Point 1 / Principle 1"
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
            Penjelasan Prinsip
          </label>
          <textarea
            rows={4}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-[#0D0D0D]">
          <input
            type="checkbox"
            checked={showOnAbout}
            onChange={(e) => setShowOnAbout(e.target.checked)}
          />
          Tampilkan juga di 3 kolom halaman About
        </label>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#355143] px-4 py-2 text-sm font-semibold text-white hover:bg-[#283f33]"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Prinsip"}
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
        {/* LIVE WEBSITE PREVIEW REAL-TIME (/principle & /about) */}
        <div className="overflow-hidden rounded-xl border border-black/15 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-black/10 bg-[#F7F7F7] px-4 py-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#355143]">
              <Eye className="h-3.5 w-3.5" />
              Live Preview Halaman /principle {showOnAbout ? "& /about" : ""}
            </span>
          </div>
          <div className="bg-[#252525] p-6 text-[#F7F7F7]">
            <h3 className="text-2xl font-bold text-white">
              {title || "Point 1"}
            </h3>
            <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-[#F7F7F7]/85">
              {summary || "Penjelasan prinsip akan tampil seperti ini di halaman /principle..."}
            </p>
          </div>
          {showOnAbout && (
            <div className="border-t border-black/10 bg-white p-5">
              <p className="text-[10px] font-bold tracking-widest text-[#355143] uppercase">
                Tampilan Kolom Ringkas di Halaman /about:
              </p>
              <h4 className="mt-1 text-xl font-bold text-[#0D0D0D]">
                {title || "Principle 1"}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#565656]">
                {summary || "Ringkasan prinsip pada halaman About..."}
              </p>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#565656]">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat daftar prinsip...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-black/10 bg-white p-8 text-center text-sm text-[#565656]">
            Belum ada data Prinsipil.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-black/10 bg-white p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#355143]">
                    #{item.sortOrder}
                  </span>
                  <h3 className="font-bold text-[#0D0D0D]">{item.title}</h3>
                  {item.showOnAbout && (
                    <span className="rounded-full bg-[#E9EEE8] px-2 py-0.5 text-[10px] font-bold text-[#355143]">
                      Tampil di About
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#565656]">
                  {item.summary}
                </p>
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
    </div>
  );
}
