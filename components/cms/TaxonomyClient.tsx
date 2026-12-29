"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Eye, Plus, Search, Trash2 } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  parent?: { name: string } | null;
  _count?: { articles: number };
}

interface TagItem {
  id: string;
  name: string;
  slug: string;
  _count?: { articles: number };
}

export default function TaxonomyClient() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [catName, setCatName] = useState("");
  const [catParentId, setCatParentId] = useState("");
  const [tagName, setTagName] = useState("");

  const loadAll = useCallback(async () => {
    const [cRes, tRes] = await Promise.all([
      fetch("/api/cms/categories"),
      fetch("/api/cms/tags"),
    ]);
    if (cRes.ok) setCategories((await cRes.json()).items || []);
    if (tRes.ok) setTags((await tRes.json()).items || []);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const res = await fetch("/api/cms/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName, parentId: catParentId || null }),
    });
    if (res.ok) {
      setCatName("");
      setCatParentId("");
      void loadAll();
    }
  };

  const addTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    const res = await fetch("/api/cms/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: tagName }),
    });
    if (res.ok) {
      setTagName("");
      void loadAll();
    }
  };

  return (
    <div className="space-y-6">
      {/* LIVE WEBSITE PREVIEW REAL-TIME (/articles Filter Bar & /articles/[slug] Tags) */}
      <div className="overflow-hidden rounded-xl border border-black/15 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-black/10 bg-[#F7F7F7] px-4 py-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#355143]">
            <Eye className="h-3.5 w-3.5" />
            Live Preview Filter Kategori (/articles) &amp; Tag Artikel
          </span>
        </div>
        <div className="space-y-5 bg-white p-6">
          <div>
            <p className="text-xl font-bold tracking-tight text-[#0D0D0D]">
              Arsip
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-9 items-center border border-black bg-black px-3.5 text-[11px] font-bold tracking-[0.12em] text-white uppercase">
                  FILTER
                </span>
                {categories.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex h-9 items-center border border-black bg-white px-3.5 text-[11px] font-bold tracking-[0.12em] text-black uppercase"
                  >
                    {c.name}
                  </span>
                ))}
                {catName.trim() && (
                  <span className="inline-flex h-9 items-center border border-dashed border-[#355143] bg-[#E9EEE8] px-3.5 text-[11px] font-bold tracking-[0.12em] text-[#355143] uppercase">
                    + {catName}
                  </span>
                )}
              </div>
              <span className="inline-flex h-10 w-52 items-center justify-between rounded-full border border-black bg-[#F7F7F7] px-4 text-xs text-[#565656]">
                <span>Cari Artikel</span>
                <Search className="h-3.5 w-3.5 text-black" />
              </span>
            </div>
          </div>

          <div className="border-t border-black/10 pt-4">
            <p className="mb-2 text-[10px] font-bold tracking-widest text-[#565656] uppercase">
              Preview Badge Tag di Halaman Artikel:
            </p>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span
                  key={t.id}
                  className="border border-[#355143]/30 bg-[#F5F5F5] px-2.5 py-1 text-xs font-semibold text-[#355143]"
                >
                  #{t.name}
                </span>
              ))}
              {tagName.trim() && (
                <span className="border border-dashed border-[#355143] bg-[#E9EEE8] px-2.5 py-1 text-xs font-semibold text-[#355143]">
                  +#{tagName}
                </span>
              )}
              {tags.length === 0 && !tagName.trim() && (
                <span className="text-xs text-[#565656]">Belum ada tag.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Kategori & Subkategori</h2>
        <form onSubmit={addCategory} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Nama kategori..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={catParentId}
            onChange={(e) => setCatParentId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Induk (Utama)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                Sub dari: {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-[#355143] px-4 py-2 text-sm font-medium text-white hover:bg-[#273D32]"
          >
            <Plus className="h-4 w-4" /> Tambah
          </button>
        </form>

        <ul className="divide-y divide-slate-100 text-sm">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-medium text-slate-800">{c.name}</span>
                {c.parent && (
                  <span className="ml-2 text-xs text-slate-400">
                    (Sub dari {c.parent.name})
                  </span>
                )}
                <p className="text-xs text-slate-400">
                  /{c.slug} • {c._count?.articles ?? 0} artikel
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/cms/categories/${c.id}`, { method: "DELETE" });
                  void loadAll();
                }}
                className="rounded p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Tags</h2>
        <form onSubmit={addTag} className="flex gap-2">
          <input
            type="text"
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            placeholder="Nama tag..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-[#355143] px-4 py-2 text-sm font-medium text-white hover:bg-[#273D32]"
          >
            <Plus className="h-4 w-4" /> Tambah
          </button>
        </form>

        <ul className="divide-y divide-slate-100 text-sm">
          {tags.map((t) => (
            <li key={t.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-medium text-slate-800">#{t.name}</span>
                <p className="text-xs text-slate-400">
                  /{t.slug} • {t._count?.articles ?? 0} artikel
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/cms/tags/${t.id}`, { method: "DELETE" });
                  void loadAll();
                }}
                className="rounded p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
    </div>
  );
}
