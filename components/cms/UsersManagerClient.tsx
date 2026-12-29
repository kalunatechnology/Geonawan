"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  Trash2,
  UserPlus,
} from "lucide-react";
import { dpopFetch } from "@/lib/auth/dpop-client";

interface UserDTO {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "EDITOR" | "AUTHOR" | "VIEWER";
  isActive: boolean;
  createdAt: string;
  _count?: { articles: number; mediaAssets: number };
}

export default function UsersManagerClient() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Form tambah user baru
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserDTO["role"]>("EDITOR");

  // Modal / Panel ganti password user
  const [pwTarget, setPwTarget] = useState<UserDTO | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dpopFetch("/api/cms/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat daftar user");
      setUsers(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await dpopFetch("/api/cms/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah user");
      setName("");
      setEmail("");
      setPassword("");
      setRole("EDITOR");
      setNotice(`User ${data.item.email} berhasil ditambahkan.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah user");
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (userId: string, nextRole: UserDTO["role"]) => {
    setError(null);
    setNotice(null);
    const res = await dpopFetch(`/api/cms/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal memperbarui role");
    } else {
      setNotice("Role pengguna berhasil diperbarui.");
      await load();
    }
  };

  const handleToggleActive = async (user: UserDTO) => {
    setError(null);
    setNotice(null);
    const res = await dpopFetch(`/api/cms/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal mengubah status user");
    } else {
      setNotice(
        `Akun ${user.email} berhasil ${!user.isActive ? "diaktifkan" : "dinonaktifkan"}.`
      );
      await load();
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwTarget) return;
    setPwSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await dpopFetch(`/api/cms/users/${pwTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengganti password");
      setNotice(`Password untuk ${pwTarget.email} berhasil diperbarui.`);
      setPwTarget(null);
      setNewPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengganti password");
    } finally {
      setPwSaving(false);
    }
  };

  const handleDelete = async (user: UserDTO) => {
    if (!confirm(`Hapus permanen akun ${user.email}?`)) return;
    setError(null);
    setNotice(null);
    const res = await dpopFetch(`/api/cms/users/${user.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal menghapus user");
    } else {
      setNotice(`User ${user.email} dihapus.`);
      await load();
    }
  };

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Tambah User */}
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-black/10 bg-white p-6 lg:col-span-4"
        >
          <h2 className="text-base font-bold text-[#0D0D0D]">
            Tambah Pengguna Baru
          </h2>

          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama editor / penulis"
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@goenawanermadi.com"
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Role Akses
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserDTO["role"])}
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            >
              <option value="ADMIN">ADMIN (Akses Penuh &amp; Kelola User)</option>
              <option value="EDITOR">EDITOR (Kelola &amp; Publish Konten)</option>
              <option value="AUTHOR">AUTHOR (Tulis Draft &amp; Upload Media)</option>
              <option value="VIEWER">VIEWER (Lihat Media Saja)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#565656] uppercase">
              Password Awal (min. 8 karakter)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="mt-1 w-full rounded-lg border border-black/20 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#355143] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#273D32] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Tambah Pengguna"}</span>
          </button>
        </form>

        {/* Tabel Daftar User */}
        <div className="space-y-4 lg:col-span-8">
          <div className="overflow-x-auto rounded-xl border border-black/10 bg-white">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-10 text-sm text-[#565656]">
                <Loader2 className="h-4 w-4 animate-spin" /> Memuat daftar
                pengguna...
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-black/10 bg-[#F7F7F7] text-xs uppercase text-[#565656]">
                  <tr>
                    <th className="px-4 py-3">Pengguna</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-black/[0.02]">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0D0D0D]">{u.name}</p>
                        <p className="text-xs text-[#565656]">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            void handleRoleChange(
                              u.id,
                              e.target.value as UserDTO["role"]
                            )
                          }
                          className="rounded border border-black/20 px-2 py-1 text-xs font-semibold"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="EDITOR">EDITOR</option>
                          <option value="AUTHOR">AUTHOR</option>
                          <option value="VIEWER">VIEWER</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(u)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            u.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {u.isActive ? "Aktif" : "Nonaktif"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPwTarget(u);
                              setNewPassword("");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-black/15 px-2.5 py-1.5 text-xs font-semibold text-[#0D0D0D] hover:bg-black/5"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Ganti Password</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(u)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            title="Hapus User"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Modal / Panel Ganti Password User */}
          {pwTarget && (
            <form
              onSubmit={handlePasswordReset}
              className="rounded-xl border border-[#355143] bg-white p-5 shadow-sm"
            >
              <h3 className="text-sm font-bold text-[#0D0D0D]">
                Ganti Password untuk {pwTarget.name} ({pwTarget.email})
              </h3>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Masukkan password baru (min. 8 karakter)"
                  className="flex-1 rounded-lg border border-black/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={pwSaving}
                  className="rounded-lg bg-[#355143] px-4 py-2 text-xs font-bold text-white uppercase hover:bg-[#273D32] disabled:opacity-60"
                >
                  {pwSaving ? "Menyimpan..." : "Simpan Password"}
                </button>
                <button
                  type="button"
                  onClick={() => setPwTarget(null)}
                  className="rounded-lg border border-black/20 px-4 py-2 text-xs font-semibold"
                >
                  Batal
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
