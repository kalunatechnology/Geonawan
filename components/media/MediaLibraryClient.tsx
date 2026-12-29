"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  FileText,
  Grid,
  Image as ImageIcon,
  List,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { MediaItemDTO } from "./MediaSelectorModal";

interface MediaDetailResponse {
  media: MediaItemDTO & {
    checksumSha256: string;
    visibility: string;
    createdAt: string;
    metadata?: {
      altText?: string | null;
      title?: string | null;
      caption?: string | null;
      description?: string | null;
      copyright?: string | null;
      credit?: string | null;
    } | null;
    revisions: Array<{ version: number; changedAt: string }>;
  };
  usageSummary: {
    totalUsages: number;
    articles: Array<{ id: string; title: string; slug: string; status: string }>;
  };
}

export default function MediaLibraryClient() {
  const [items, setItems] = useState<MediaItemDTO[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [mimeGroup, setMimeGroup] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [selectedDetail, setSelectedDetail] = useState<MediaDetailResponse | null>(null);
  const [metaForm, setMetaForm] = useState({
    title: "",
    altText: "",
    caption: "",
    description: "",
    copyright: "",
    credit: "",
  });
  const [savingMeta, setSavingMeta] = useState(false);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "24",
      });
      if (search.trim()) params.set("search", search.trim());
      if (mimeGroup) params.set("mimeGroup", mimeGroup);
      if (statusFilter) params.set("status", statusFilter);

      const res = await fetch(`/api/media?${params.toString()}`);
      if (!res.ok) throw new Error("Gagal memuat Media Library");
      const data = await res.json();
      setItems(data.items || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Error loading media");
    } finally {
      setLoading(false);
    }
  }, [page, search, mimeGroup, statusFilter]);

  useEffect(() => {
    void fetchMedia();
  }, [fetchMedia]);

  const openDetail = async (id: string) => {
    const res = await fetch(`/api/media/${id}`);
    if (!res.ok) return;
    const data: MediaDetailResponse = await res.json();
    setSelectedDetail(data);
    setMetaForm({
      title: data.media.metadata?.title || "",
      altText: data.media.metadata?.altText || "",
      caption: data.media.metadata?.caption || "",
      description: data.media.metadata?.description || "",
      copyright: data.media.metadata?.copyright || "",
      credit: data.media.metadata?.credit || "",
    });
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setBannerError(null);
    setUploadProgress(`Mengunggah & mengonversi ${files.length} file ke WebP...`);

    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload gagal");

      setUploadProgress(
        `Berhasil memproses ${data.uploaded?.length || 0} file.` +
          (data.errors?.length ? ` (${data.errors.length} gagal)` : "")
      );
      await fetchMedia();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Upload error");
      setUploadProgress(null);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDetail) return;
    setSavingMeta(true);
    try {
      const res = await fetch(`/api/media/${selectedDetail.media.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(metaForm),
      });
      if (!res.ok) throw new Error("Gagal memperbarui metadata");
      await openDetail(selectedDetail.media.id);
      await fetchMedia();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingMeta(false);
    }
  };

  const handleReplaceFile = async (file: File | undefined) => {
    if (!file || !selectedDetail) return;
    setBannerError(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/media/${selectedDetail.media.id}/replace`, {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      setBannerError(data.error || "Gagal mengganti media");
      return;
    }
    await openDetail(selectedDetail.media.id);
    await fetchMedia();
  };

  const handleDelete = async (id: string) => {
    setBannerError(null);
    const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setBannerError(
        data.error || "Media tidak dapat dihapus karena masih digunakan."
      );
      return;
    }
    setSelectedDetail(null);
    await fetchMedia();
  };

  const handleRestore = async (id: string) => {
    const res = await fetch(`/api/media/${id}/restore`, { method: "POST" });
    if (res.ok) {
      await openDetail(id);
      await fetchMedia();
    }
  };

  const handleArchiveToggle = async (id: string, archive: boolean) => {
    const res = await fetch(`/api/media/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archive }),
    });
    if (res.ok) {
      await openDetail(id);
      await fetchMedia();
    }
  };

  return (
    <div className="space-y-6">
      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          void handleUpload(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
          dragActive
            ? "border-teal-600 bg-teal-50/70"
            : "border-slate-300 bg-white hover:border-slate-400"
        }`}
      >
        <UploadCloud className="mb-3 h-10 w-10 text-teal-700" />
        <p className="text-sm font-semibold text-slate-800">
          Drag & drop gambar atau PDF ke sini, atau klik untuk memilih file
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Semua gambar raster otomatis dikonversi ke format WebP teroptimasi (Thumbnail, Small, Medium, Large, XLarge).
        </p>
        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>{uploading ? "Memproses..." : "Pilih File"}</span>
          <input
            type="file"
            multiple
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files)}
          />
        </label>
        {uploadProgress && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-teal-700">
            <CheckCircle2 className="h-4 w-4" />
            {uploadProgress}
          </p>
        )}
      </div>

      {bannerError && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{bannerError}</span>
          </div>
          <button type="button" onClick={() => setBannerError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari media..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <select
            value={mimeGroup}
            onChange={(e) => {
              setMimeGroup(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Semua Tipe</option>
            <option value="image">Gambar</option>
            <option value="svg">SVG</option>
            <option value="document">Dokumen PDF</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Status Aktif</option>
            <option value="READY">Ready</option>
            <option value="PROCESSING">Processing</option>
            <option value="ARCHIVED">Archived</option>
            <option value="PENDING_DELETE">Pending Delete</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchMedia()}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`rounded-lg p-2 ${
              viewMode === "grid" ? "bg-teal-50 text-teal-700" : "text-slate-500"
            }`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded-lg p-2 ${
              viewMode === "list" ? "bg-teal-50 text-teal-700" : "text-slate-500"
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Media Grid / List */}
      {loading ? (
        <div className="flex h-48 items-center justify-center text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Memuat...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400">
          <ImageIcon className="mx-auto mb-3 h-10 w-10" />
          <p className="text-sm">Belum ada media tersimpan.</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((item) => {
            const thumb =
              item.urls.variants.thumbnail ||
              item.urls.variants.small ||
              item.urls.original;
            const isPdf = item.mimeType === "application/pdf";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => void openDetail(item.id)}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-teal-600 hover:shadow-md"
              >
                <div className="relative aspect-square bg-slate-100">
                  {isPdf ? (
                    <div className="flex h-full items-center justify-center text-slate-400">
                      <FileText className="h-10 w-10" />
                    </div>
                  ) : (
                    <img
                      src={thumb}
                      alt={item.metadata?.altText || item.originalName}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute left-2 top-2 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    {item.status}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {item.metadata?.title || item.originalName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {(item.fileSize / 1024).toFixed(1)} KB • {item.usageCount ?? 0} pakai
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Media</th>
                <th className="px-4 py-3">Dimensi</th>
                <th className="px-4 py-3">Ukuran</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Penggunaan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => void openDetail(item.id)}
                  className="cursor-pointer hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {item.metadata?.title || item.originalName}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {item.width ? `${item.width} × ${item.height}` : "-"}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {(item.fileSize / 1024).toFixed(1)} KB
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.usageCount ?? 0} konten</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 disabled:opacity-40"
        >
          Sebelumnya
        </button>
        <span>
          Halaman {page} dari {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>

      {/* Media Detail Drawer */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Detail Media</h3>
                <p className="text-xs text-slate-500">
                  ID: {selectedDetail.media.id} • v{selectedDetail.media.version}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              {selectedDetail.media.mimeType !== "application/pdf" && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <img
                    src={
                      selectedDetail.media.urls.variants.medium ||
                      selectedDetail.media.urls.original
                    }
                    alt={selectedDetail.media.metadata?.altText || ""}
                    className="max-h-64 w-full object-contain"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div>
                  <span className="text-slate-400">MIME Type</span>
                  <p className="font-medium text-slate-800">{selectedDetail.media.mimeType}</p>
                </div>
                <div>
                  <span className="text-slate-400">Dimensi</span>
                  <p className="font-medium text-slate-800">
                    {selectedDetail.media.width
                      ? `${selectedDetail.media.width} × ${selectedDetail.media.height} px`
                      : "-"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">WebP Variants</span>
                  <p className="font-medium text-slate-800">
                    {selectedDetail.media.variants.map((v) => v.variantName).join(", ") || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Status</span>
                  <p className="font-medium text-slate-800">{selectedDetail.media.status}</p>
                </div>
              </div>

              {/* Usage Inspector */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="text-xs font-semibold uppercase text-slate-500">
                  Penggunaan Media ({selectedDetail.usageSummary.totalUsages})
                </h4>
                {selectedDetail.usageSummary.articles.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Media ini belum digunakan di artikel mana pun.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {selectedDetail.usageSummary.articles.map((art) => (
                      <li key={art.id} className="flex items-center justify-between">
                        <span className="font-medium text-slate-800">{art.title}</span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                          {art.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Metadata Editor */}
              <form onSubmit={handleSaveMetadata} className="space-y-3">
                <h4 className="text-xs font-semibold uppercase text-slate-500">
                  Edit Metadata
                </h4>
                <input
                  type="text"
                  placeholder="Title"
                  value={metaForm.title}
                  onChange={(e) => setMetaForm({ ...metaForm, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Alt Text (SEO)"
                  value={metaForm.altText}
                  onChange={(e) => setMetaForm({ ...metaForm, altText: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Caption"
                  value={metaForm.caption}
                  onChange={(e) => setMetaForm({ ...metaForm, caption: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Copyright"
                    value={metaForm.copyright}
                    onChange={(e) =>
                      setMetaForm({ ...metaForm, copyright: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Credit"
                    value={metaForm.credit}
                    onChange={(e) => setMetaForm({ ...metaForm, credit: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingMeta}
                  className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
                >
                  {savingMeta ? "Menyimpan..." : "Simpan Metadata"}
                </button>
              </form>

              {/* Lifecycle Actions */}
              <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Ganti File (Versi Baru)
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => void handleReplaceFile(e.target.files?.[0])}
                  />
                </label>

                {selectedDetail.media.status === "PENDING_DELETE" ? (
                  <button
                    type="button"
                    onClick={() => void handleRestore(selectedDetail.media.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Pulihkan Media
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        void handleArchiveToggle(
                          selectedDetail.media.id,
                          selectedDetail.media.status !== "ARCHIVED"
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      {selectedDetail.media.status === "ARCHIVED" ? "Aktifkan" : "Arsipkan"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(selectedDetail.media.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus Aman
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
