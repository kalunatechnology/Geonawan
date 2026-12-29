"use client";

import React, { useEffect, useState } from "react";
import { Building2, Loader2, Plus, Trash2 } from "lucide-react";
import { dpopFetch } from "@/lib/auth/dpop-client";

interface DepartmentDTO {
  id: string;
  code: string;
  name: string;
  description: string | null;
  _count?: { users: number; articles: number };
}

export default function OrganizationManagerClient() {
  const [items, setItems] = useState<DepartmentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/departments");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await dpopFetch("/api/cms/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, name, description: description || null }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Gagal menambah departemen");
      setCode("");
      setName("");
      setDescription("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus departemen ini?")) return;
    await dpopFetch(`/api/cms/departments/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-black/10 bg-white p-6 lg:col-span-4"
      >
        <h2 className="text-base font-bold text-[#0D0D0D]">
          Tambah Divisi / Departemen ERP
        </h2>

        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-[#565656] uppercase">
            Kode Divisi
          </label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Contoh: RED, MEDIA, EXEC"
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm uppercase"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-[#565656] uppercase">
            Nama Departemen / Unit Kerja
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Redaksi & Editorial"
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-[#565656] uppercase">
            Deskripsi Tanggung Jawab
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#355143] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#273D32]"
        >
          <Plus className="h-4 w-4" />
          <span>{saving ? "Menyimpan..." : "Tambah Departemen"}</span>
        </button>
      </form>

      <div className="space-y-3 lg:col-span-8">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#565656]">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat struktur organisasi...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-black/10 bg-white p-8 text-center text-sm text-[#565656]">
            Belum ada departemen ERP terdaftar.
          </div>
        ) : (
          items.map((dep) => (
            <div
              key={dep.id}
              className="cms-card flex items-center justify-between gap-4 rounded-xl border border-black/10 bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9EEE8] text-[#355143]">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-black px-2 py-0.5 text-[10px] font-bold text-white">
                      {dep.code}
                    </span>
                    <h3 className="font-bold text-[#0D0D0D]">{dep.name}</h3>
                  </div>
                  {dep.description && (
                    <p className="mt-1 text-xs text-[#565656]">
                      {dep.description}
                    </p>
                  )}
                  <p className="mt-1.5 text-[11px] font-medium text-[#355143]">
                    {dep._count?.users ?? 0} Pengguna • {dep._count?.articles ?? 0}{" "}
                    Konten
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(dep.id)}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
