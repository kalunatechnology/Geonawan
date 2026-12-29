"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Image as ImageIcon, Loader2, Search, Upload, X } from "lucide-react";

export interface MediaItemDTO {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  status: string;
  version: number;
  usageCount?: number;
  metadata?: {
    altText?: string | null;
    title?: string | null;
    caption?: string | null;
  } | null;
  variants: Array<{
    variantName: string;
    format: string;
    width: number;
    height: number;
  }>;
  urls: {
    original: string;
    variants: Record<string, string>;
  };
}

interface MediaSelectorModalProps {
  open: boolean;
  multiple?: boolean;
  title?: string;
  onClose: () => void;
  onSelect: (items: MediaItemDTO[]) => void;
}

export default function MediaSelectorModal({
  open,
  multiple = false,
  title = "Select Media from Library",
  onClose,
  onSelect,
}: MediaSelectorModalProps) {
  const [items, setItems] = useState<MediaItemDTO[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "18",
        mimeGroup: "image",
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/media?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load media library");
      const data = await res.json();
      setItems(data.items || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading media");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    if (open) {
      setSelectedIds([]);
      void fetchMedia();
    }
  }, [open, fetchMedia]);

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      Array.from(fileList).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      await fetchMedia();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (!open) return null;

  const toggleSelect = (id: string) => {
    if (multiple) {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    } else {
      setSelectedIds([id]);
    }
  };

  const handleConfirm = () => {
    const selected = items.filter((item) => selectedIds.includes(item.id));
    onSelect(selected);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-teal-700" />
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-6 py-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama file, judul, atau alt text..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploading ? "Mengonversi WebP..." : "Upload Baru"}</span>
            <input
              type="file"
              accept="image/*"
              multiple={multiple}
              className="hidden"
              onChange={(e) => void handleUploadFiles(e.target.files)}
            />
          </label>
        </div>

        {error && (
          <div className="mx-6 mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex h-48 items-center justify-center text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Memuat Media Library...
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-slate-400">
              <ImageIcon className="mb-2 h-10 w-10" />
              <p className="text-sm">Belum ada media yang sesuai.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
              {items.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                const thumbUrl =
                  item.urls.variants.thumbnail ||
                  item.urls.variants.small ||
                  item.urls.original;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelect(item.id)}
                    className={`group relative overflow-hidden rounded-xl border text-left transition ${
                      isSelected
                        ? "border-teal-600 ring-2 ring-teal-600"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="aspect-square w-full bg-slate-100">
                      <img
                        src={thumbUrl}
                        alt={item.metadata?.altText || item.originalName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {isSelected && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-white shadow">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                    <div className="p-2">
                      <p className="truncate text-xs font-medium text-slate-800">
                        {item.metadata?.title || item.originalName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {item.width ? `${item.width}x${item.height}` : item.mimeType}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <span>
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={handleConfirm}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-40"
            >
              Pilih ({selectedIds.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
