"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Heading2,
  Image as ImageIcon,
  Images,
  List,
  Loader2,
  Plus,
  Quote,
  Save,
  Send,
  Trash2,
  Type,
  Video,
} from "lucide-react";
import type { ContentBlock } from "@/lib/cms/blocks";
import MediaSelectorModal, { type MediaItemDTO } from "@/components/media/MediaSelectorModal";

interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
}

interface ArticleEditorProps {
  articleId?: string;
}

function makeBlockId() {
  return `blk_${Math.random().toString(36).slice(2, 10)}`;
}

export default function ArticleEditorClient({ articleId }: ArticleEditorProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(articleId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [status, setStatus] = useState<
    "DRAFT" | "IN_REVIEW" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED"
  >("DRAFT");
  const [kind, setKind] = useState<"ARTICLE" | "BLOG">("ARTICLE");
  const [isPopular, setIsPopular] = useState(false);
  const [readingTime, setReadingTime] = useState(5);
  const [departmentId, setDepartmentId] = useState("");
  const [departments, setDepartments] = useState<Array<{ id: string; code: string; name: string }>>([]);
  const [revisions, setRevisions] = useState<
    Array<{
      id: string;
      version: number;
      status: string;
      changeNote: string | null;
      createdAt: string;
      changedBy: { name: string };
    }>
  >([]);
  const [footnotes, setFootnotes] = useState<Array<{ text: string; source: string }>>([]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [blocks, setBlocks] = useState<ContentBlock[]>([
    { id: makeBlockId(), type: "paragraph", text: "" },
  ]);

  const [featuredMedia, setFeaturedMedia] = useState<MediaItemDTO | null>(null);
  const [ogMedia, setOgMedia] = useState<MediaItemDTO | null>(null);
  const [mediaCache, setMediaCache] = useState<Record<string, MediaItemDTO>>({});

  const [categories, setCategories] = useState<TaxonomyItem[]>([]);
  const [tags, setTags] = useState<TaxonomyItem[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");

  const [selectorMode, setSelectorMode] = useState<
    | { type: "featured" }
    | { type: "og" }
    | { type: "inline"; blockId: string }
    | { type: "gallery"; blockId: string }
    | null
  >(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, tagRes, depRes] = await Promise.all([
          fetch("/api/cms/categories"),
          fetch("/api/cms/tags"),
          fetch("/api/cms/departments"),
        ]);
        if (catRes.ok) {
          const d = await catRes.json();
          setCategories(d.items || []);
        }
        if (tagRes.ok) {
          const d = await tagRes.json();
          setTags(d.items || []);
        }
        if (depRes.ok) {
          const d = await depRes.json();
          setDepartments(d.items || []);
        }

        if (articleId) {
          const artRes = await fetch(`/api/cms/articles/${articleId}`);
          if (!artRes.ok) throw new Error("Gagal memuat artikel");
          const { article } = await artRes.json();
          setTitle(article.title || "");
          setSlug(article.slug || "");
          setExcerpt(article.excerpt || "");
          setStatus(article.status || "DRAFT");
          setKind(article.kind || "ARTICLE");
          setIsPopular(Boolean(article.isPopular));
          setReadingTime(Number(article.readingTime) || 5);
          setDepartmentId(article.departmentId || "");
          setFootnotes(
            Array.isArray(article.footnotesJson) ? article.footnotesJson : []
          );
          const revRes = await fetch(`/api/cms/articles/${articleId}/revisions`);
          if (revRes.ok) {
            const revData = await revRes.json();
            setRevisions(revData.items || []);
          }
          setScheduledAt(
            article.scheduledAt ? new Date(article.scheduledAt).toISOString().slice(0, 16) : ""
          );
          setBlocks(
            Array.isArray(article.contentJson) && article.contentJson.length > 0
              ? article.contentJson
              : [{ id: makeBlockId(), type: "paragraph", text: "" }]
          );
          if (article.featuredMedia) {
            setFeaturedMedia({
              ...article.featuredMedia,
              urls: article.featuredMediaUrls,
            });
          }
          if (article.ogMedia) {
            setOgMedia({
              ...article.ogMedia,
              urls: article.ogMediaUrls,
            });
          }
          setSelectedCategoryIds(
            (article.categories || []).map((c: { categoryId: string }) => c.categoryId)
          );
          setSelectedTagIds(
            (article.tags || []).map((t: { tagId: string }) => t.tagId)
          );
          setMetaTitle(article.metaTitle || "");
          setMetaDescription(article.metaDescription || "");
          setCanonicalUrl(article.canonicalUrl || "");
          setOgTitle(article.ogTitle || "");
          setOgDescription(article.ogDescription || "");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [articleId]);

  const addBlock = (type: ContentBlock["type"]) => {
    const id = makeBlockId();
    if (type === "heading") {
      setBlocks((b) => [...b, { id, type: "heading", level: 2, text: "" }]);
    } else if (type === "paragraph") {
      setBlocks((b) => [...b, { id, type: "paragraph", text: "" }]);
    } else if (type === "list") {
      setBlocks((b) => [...b, { id, type: "list", style: "unordered", items: [""] }]);
    } else if (type === "quote") {
      setBlocks((b) => [...b, { id, type: "quote", text: "", attribution: "" }]);
    } else if (type === "image") {
      setBlocks((b) => [...b, { id, type: "image", mediaId: "", caption: "" }]);
      setSelectorMode({ type: "inline", blockId: id });
    } else if (type === "gallery") {
      setBlocks((b) => [...b, { id, type: "gallery", items: [], columns: 3 }]);
      setSelectorMode({ type: "gallery", blockId: id });
    } else if (type === "embed") {
      setBlocks((b) => [...b, { id, type: "embed", url: "https://", caption: "" }]);
    }
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setBlocks(copy);
  };

  const handleSave = async (targetStatus?: "DRAFT" | "PUBLISHED") => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title,
        slug: slug || undefined,
        excerpt: excerpt || null,
        contentJson: blocks.filter((b) =>
          b.type === "image" ? Boolean(b.mediaId) : b.type === "gallery" ? b.items.length > 0 : true
        ),
        status: targetStatus ?? status,
        kind,
        isPopular,
        readingTime: Number(readingTime) || 5,
        departmentId: departmentId || null,
        footnotesJson: footnotes.filter((f) => f.text.trim().length > 0),
        scheduledAt:
          (targetStatus ?? status) === "SCHEDULED" && scheduledAt
            ? new Date(scheduledAt).toISOString()
            : null,
        featuredMediaId: featuredMedia?.id || null,
        ogMediaId: ogMedia?.id || null,
        categoryIds: selectedCategoryIds,
        tagIds: selectedTagIds,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        canonicalUrl: canonicalUrl || null,
        ogTitle: ogTitle || null,
        ogDescription: ogDescription || null,
      };

      const res = await fetch(
        articleId ? `/api/cms/articles/${articleId}` : "/api/cms/articles",
        {
          method: articleId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan artikel");

      if (!articleId && data.article?.id) {
        router.push(`/admin/articles/${data.article.id}`);
      } else {
        setStatus(data.article.status);
        setSlug(data.article.slug);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Memuat editor...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Main Content Editor */}
      <div className="space-y-6 lg:col-span-2">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul Artikel..."
            className="w-full border-b border-slate-200 pb-3 text-2xl font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-500">Slug URL</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="otomatis-dari-judul"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">Ringkasan (Excerpt)</label>
              <input
                type="text"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Ringkasan singkat artikel..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Block Editor */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-700">Blok Konten</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => addBlock("heading")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
              >
                <Heading2 className="h-3.5 w-3.5" /> Heading
              </button>
              <button
                type="button"
                onClick={() => addBlock("paragraph")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
              >
                <Type className="h-3.5 w-3.5" /> Paragraf
              </button>
              <button
                type="button"
                onClick={() => addBlock("list")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => addBlock("quote")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
              >
                <Quote className="h-3.5 w-3.5" /> Quote
              </button>
              <button
                type="button"
                onClick={() => addBlock("image")}
                className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-100"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Gambar
              </button>
              <button
                type="button"
                onClick={() => addBlock("gallery")}
                className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-100"
              >
                <Images className="h-3.5 w-3.5" /> Gallery
              </button>
              <button
                type="button"
                onClick={() => addBlock("embed")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
              >
                <Video className="h-3.5 w-3.5" /> Embed
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {blocks.map((block, idx) => (
              <div
                key={block.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold uppercase">{block.type}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      className="rounded p-1 hover:bg-slate-200"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      className="rounded p-1 hover:bg-slate-200"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBlocks((prev) => prev.filter((b) => b.id !== block.id))
                      }
                      className="rounded p-1 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {block.type === "heading" && (
                  <div className="flex gap-2">
                    <select
                      value={block.level}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id
                              ? { ...b, level: Number(e.target.value) as 2 | 3 | 4 }
                              : b
                          )
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                    >
                      <option value={2}>H2</option>
                      <option value={3}>H3</option>
                      <option value={4}>H4</option>
                    </select>
                    <input
                      type="text"
                      value={block.text}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id ? { ...b, text: e.target.value } : b
                          )
                        )
                      }
                      placeholder="Teks heading..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
                    />
                  </div>
                )}

                {block.type === "paragraph" && (
                  <textarea
                    rows={3}
                    value={block.text}
                    onChange={(e) =>
                      setBlocks((prev) =>
                        prev.map((b) =>
                          b.id === block.id ? { ...b, text: e.target.value } : b
                        )
                      )
                    }
                    placeholder="Tulis paragraf... (mendukung **bold**, *italic*, [link](url))"
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                  />
                )}

                {block.type === "list" && (
                  <div className="space-y-2">
                    <select
                      value={block.style}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id && b.type === "list"
                              ? { ...b, style: e.target.value as "ordered" | "unordered" }
                              : b
                          )
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      <option value="unordered">Bullet List</option>
                      <option value="ordered">Numbered List</option>
                    </select>
                    <textarea
                      rows={3}
                      value={block.items.join("\n")}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id && b.type === "list"
                              ? { ...b, items: e.target.value.split("\n") }
                              : b
                          )
                        )
                      }
                      placeholder="Satu item per baris..."
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                    />
                  </div>
                )}

                {block.type === "quote" && (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={block.text}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id ? { ...b, text: e.target.value } : b
                          )
                        )
                      }
                      placeholder="Isi kutipan..."
                      className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm italic"
                    />
                    <input
                      type="text"
                      value={block.attribution || ""}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id ? { ...b, attribution: e.target.value } : b
                          )
                        )
                      }
                      placeholder="Sumber / penulis kutipan (opsional)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                )}

                {block.type === "image" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600">
                        Media ID: <code>{block.mediaId || "(belum dipilih)"}</code>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectorMode({ type: "inline", blockId: block.id })
                        }
                        className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white"
                      >
                        Pilih dari Library
                      </button>
                    </div>
                    {block.mediaId && mediaCache[block.mediaId] && (
                      <img
                        src={
                          mediaCache[block.mediaId].urls.variants.medium ||
                          mediaCache[block.mediaId].urls.original
                        }
                        alt=""
                        className="max-h-48 rounded-lg object-cover"
                      />
                    )}
                    <input
                      type="text"
                      value={block.caption || ""}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id ? { ...b, caption: e.target.value } : b
                          )
                        )
                      }
                      placeholder="Caption gambar..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                )}

                {block.type === "gallery" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600">
                        {block.items.length} gambar terpilih
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectorMode({ type: "gallery", blockId: block.id })
                        }
                        className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white"
                      >
                        Pilih Gambar Gallery
                      </button>
                    </div>
                  </div>
                )}

                {block.type === "embed" && (
                  <div className="space-y-2">
                    <input
                      type="url"
                      value={block.url}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b) =>
                            b.id === block.id ? { ...b, url: e.target.value } : b
                          )
                        )
                      }
                      placeholder="https://..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Kutipan / Referensi [1] untuk Kolom Kanan Article Page.svg */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Kutipan &amp; Referensi Kolom Kanan (Article Page)
              </h3>
              <p className="text-xs text-slate-500">
                Akan ditampilkan bernomor [1], [2], dst. di sisi kanan isi artikel.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setFootnotes((prev) => [...prev, { text: "", source: "" }])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Kutipan
            </button>
          </div>
          {footnotes.map((fn, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
            >
              <div className="sm:col-span-7">
                <input
                  type="text"
                  value={fn.text}
                  onChange={(e) =>
                    setFootnotes((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, text: e.target.value } : item
                      )
                    )
                  }
                  placeholder={`[${idx + 1}] Isi kutipan...`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={fn.source}
                  onChange={(e) =>
                    setFootnotes((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, source: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Judul Buku, 1999"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div className="flex items-center justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() =>
                    setFootnotes((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="rounded p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* SEO Panel */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-bold text-slate-800">SEO & Open Graph Metadata</h3>
          <input
            type="text"
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            placeholder="Meta Title"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="Meta Description"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={canonicalUrl}
            onChange={(e) => setCanonicalUrl(e.target.value)}
            placeholder="Canonical URL (opsional)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={ogTitle}
              onChange={(e) => setOgTitle(e.target.value)}
              placeholder="OG Title"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={ogDescription}
              onChange={(e) => setOgDescription(e.target.value)}
              placeholder="OG Description"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-800">Publikasi &amp; Klasifikasi</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase">
              Jenis Konten
            </label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as "ARTICLE" | "BLOG")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="ARTICLE">Artikel (Halaman /articles)</option>
              <option value="BLOG">Blog / Newsletter (Halaman /newsletter)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase">
                Waktu Baca (mnt)
              </label>
              <input
                type="number"
                min={1}
                max={120}
                value={readingTime}
                onChange={(e) => setReadingTime(Number(e.target.value) || 5)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <label className="mt-5 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
              />
              Tampil di Populer
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase">
              Departemen / Divisi (ERP)
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">— Umum / Tanpa Divisi —</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  [{d.code}] {d.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={status}
            onChange={(e) =>
              setStatus(
                e.target.value as
                  | "DRAFT"
                  | "IN_REVIEW"
                  | "SCHEDULED"
                  | "PUBLISHED"
                  | "ARCHIVED"
              )
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="DRAFT">Draft</option>
            <option value="IN_REVIEW">Menunggu Review</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          {status === "SCHEDULED" && (
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("DRAFT")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Save className="h-4 w-4" />
              Simpan Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("PUBLISHED")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
            >
              <Send className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Publish Artikel"}
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              <Eye className="h-4 w-4" />
              Preview
            </button>
          </div>
          {revisions.length > 0 && (
            <div className="mt-4 border-t border-slate-200 pt-3">
              <p className="text-xs font-bold text-slate-700 uppercase">
                Riwayat Revisi ({revisions.length})
              </p>
              <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
                {revisions.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px]"
                  >
                    <p className="font-semibold text-slate-800">
                      v{r.version} • {r.status}
                    </p>
                    <p className="text-slate-500">
                      {r.changedBy.name} •{" "}
                      {new Date(r.createdAt).toLocaleString("id-ID")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Featured Image */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-800">Featured Image</h3>
          {featuredMedia ? (
            <div className="space-y-2">
              <img
                src={
                  featuredMedia.urls.variants.medium ||
                  featuredMedia.urls.variants.small ||
                  featuredMedia.urls.original
                }
                alt=""
                className="h-36 w-full rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={() => setFeaturedMedia(null)}
                className="text-xs text-red-600 hover:underline"
              >
                Hapus Featured Image
              </button>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setSelectorMode({ type: "featured" })}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-xs font-medium text-slate-600 hover:border-teal-600 hover:text-teal-700"
          >
            <Plus className="h-4 w-4" />
            Pilih Featured Image
          </button>
        </div>

        {/* Categories & Tags */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-800">Kategori</h3>
          <div className="max-h-40 space-y-1.5 overflow-y-auto text-sm">
            {categories.map((cat) => (
              <label key={cat.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedCategoryIds.includes(cat.id)}
                  onChange={(e) =>
                    setSelectedCategoryIds((prev) =>
                      e.target.checked
                        ? [...prev, cat.id]
                        : prev.filter((id) => id !== cat.id)
                    )
                  }
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>

          <h3 className="pt-3 text-sm font-bold text-slate-800">Tags</h3>
          <div className="max-h-40 space-y-1.5 overflow-y-auto text-sm">
            {tags.map((t) => (
              <label key={t.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedTagIds.includes(t.id)}
                  onChange={(e) =>
                    setSelectedTagIds((prev) =>
                      e.target.checked
                        ? [...prev, t.id]
                        : prev.filter((id) => id !== t.id)
                    )
                  }
                />
                <span>#{t.name}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Media Selector Modal */}
      <MediaSelectorModal
        open={selectorMode !== null}
        multiple={selectorMode?.type === "gallery"}
        onClose={() => setSelectorMode(null)}
        onSelect={(picked) => {
          if (!selectorMode || picked.length === 0) return;

          const newCache = { ...mediaCache };
          for (const p of picked) newCache[p.id] = p;
          setMediaCache(newCache);

          if (selectorMode.type === "featured") {
            setFeaturedMedia(picked[0]);
          } else if (selectorMode.type === "og") {
            setOgMedia(picked[0]);
          } else if (selectorMode.type === "inline") {
            setBlocks((prev) =>
              prev.map((b) =>
                b.id === selectorMode.blockId && b.type === "image"
                  ? {
                      ...b,
                      mediaId: picked[0].id,
                      altText: picked[0].metadata?.altText || "",
                    }
                  : b
              )
            );
          } else if (selectorMode.type === "gallery") {
            setBlocks((prev) =>
              prev.map((b) =>
                b.id === selectorMode.blockId && b.type === "gallery"
                  ? {
                      ...b,
                      items: picked.map((p) => ({
                        mediaId: p.id,
                        caption: p.metadata?.caption || "",
                      })),
                    }
                  : b
              )
            );
          }
        }}
      />

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-6">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-8 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <span className="text-xs font-semibold uppercase text-teal-700">
                Preview Artikel
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>
            <h1 className="text-3xl font-bold text-slate-900">{title || "(Tanpa Judul)"}</h1>
            {excerpt && <p className="mt-2 text-slate-600">{excerpt}</p>}
            <div className="mt-6 space-y-4 text-slate-800">
              {blocks.map((b) => {
                if (b.type === "heading")
                  return (
                    <h2 key={b.id} className="text-xl font-bold">
                      {b.text}
                    </h2>
                  );
                if (b.type === "paragraph")
                  return (
                    <p key={b.id} className="leading-relaxed">
                      {b.text}
                    </p>
                  );
                if (b.type === "quote")
                  return (
                    <blockquote
                      key={b.id}
                      className="border-l-4 border-teal-600 pl-4 italic text-slate-600"
                    >
                      {b.text}
                    </blockquote>
                  );
                if (b.type === "list")
                  return (
                    <ul key={b.id} className="list-disc pl-5">
                      {b.items.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  );
                return null;
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
