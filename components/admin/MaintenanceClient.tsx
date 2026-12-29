"use client";

import React, { useState } from "react";
import { Loader2, Play, ShieldAlert } from "lucide-react";
import type { ReconciliationReport } from "@/lib/media/reconciler";

export default function MaintenanceClient() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ReconciliationReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runCheck = async (purgeExpired: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/media/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purgeExpired }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menjalankan rekonsiliasi");
      setReport(data.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">
          Orphan Media Detection & Reconciliation
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Memeriksa konsistensi antara database MySQL dan Local Filesystem Storage
          (file yatim, record hilang, variant tidak lengkap, duplikasi checksum, dan masa tenggang 30 hari).
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void runCheck(false)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Jalankan Audit Konsistensi
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => void runCheck(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100"
          >
            <ShieldAlert className="h-4 w-4" />
            Audit & Purge Media Kedaluwarsa (&gt;30 Hari)
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
        )}
      </div>

      {report && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-bold text-slate-800">
            Laporan Rekonsiliasi ({new Date(report.checkedAt).toLocaleString("id-ID")})
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs text-slate-500">Asset di DB</span>
              <p className="text-2xl font-bold">{report.totalAssetsInDb}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs text-slate-500">File di Disk</span>
              <p className="text-2xl font-bold">{report.totalFilesOnDisk}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs text-slate-500">Orphan Files</span>
              <p className="text-2xl font-bold">{report.orphanedFilesOnDisk.length}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs text-slate-500">Purged Expired</span>
              <p className="text-2xl font-bold">{report.purgedExpiredCount}</p>
            </div>
          </div>
          <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
            {JSON.stringify(report, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
