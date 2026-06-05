"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  getReports,
  updateStatus,
  type Severity,
  type WasteReport,
} from "@/lib/storage";
import ReportCard from "@/components/ReportCard";

const FILTERS: { key: "all" | Severity; label: string }[] = [
  { key: "all", label: "All" },
  { key: "high", label: "High" },
  { key: "medium", label: "Medium" },
  { key: "low", label: "Low" },
];

export default function HistoryPage() {
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [filter, setFilter] = useState<"all" | Severity>("all");

  useEffect(() => {
    setReports(getReports());
  }, []);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? reports
        : reports.filter((r) => r.severity === filter),
    [reports, filter]
  );

  function toggle(id: string) {
    const r = reports.find((x) => x.id === id);
    if (!r) return;
    updateStatus(id, r.status === "resolved" ? "pending" : "resolved");
    setReports(getReports());
  }

  return (
    <main className="page px-5 pt-8">
      <header className="mb-5">
        <h1 className="text-[28px] font-bold leading-tight text-ink">
          My Reports
        </h1>
        <p className="text-sm text-muted">
          {reports.length} total report{reports.length === 1 ? "" : "s"}
        </p>
      </header>

      {/* Filter chips */}
      <div className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
              filter === key
                ? "bg-ink text-white"
                : "bg-card text-muted shadow-sm"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-card p-8 text-center shadow-sm">
          <p className="text-3xl">📭</p>
          <p className="mt-2 text-sm font-semibold text-ink">
            {reports.length === 0 ? "No reports yet" : "No reports match this filter"}
          </p>
          {reports.length === 0 && (
            <Link
              href="/report"
              className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-ink"
            >
              Report a Bin
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <ReportCard key={r.id} report={r} onToggleStatus={toggle} />
          ))}
        </div>
      )}
    </main>
  );
}
