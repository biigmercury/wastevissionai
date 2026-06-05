"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getReports, updateStatus, type WasteReport } from "@/lib/storage";
import ReportCard from "@/components/ReportCard";
import { Suspense } from "react";

function isToday(iso: string): boolean {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function HomeContent() {
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [toast, setToast] = useState(false);
  const params = useSearchParams();

  useEffect(() => {
    setReports(getReports());
  }, []);

  useEffect(() => {
    if (params.get("sent") === "1") {
      setToast(true);
      const t = setTimeout(() => setToast(false), 2800);
      // Clean the URL so refresh doesn't re-show the toast.
      window.history.replaceState({}, "", "/");
      return () => clearTimeout(t);
    }
  }, [params]);

  const todayReports = reports.filter((r) => isToday(r.timestamp));
  const resolved = reports.filter((r) => r.status === "resolved").length;
  const pending = reports.filter((r) => r.status === "pending").length;

  function toggle(id: string) {
    const r = reports.find((x) => x.id === id);
    if (!r) return;
    const next = r.status === "resolved" ? "pending" : "resolved";
    updateStatus(id, next);
    setReports(getReports());
  }

  return (
    <main className="page px-5 pt-8">
      {toast && (
        <div className="fixed left-1/2 top-6 z-50 -translate-x-1/2 animate-fade-in rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-white shadow-lg">
          ✅ Alert sent successfully
        </div>
      )}

      {/* Greeting */}
      <header className="flex items-center gap-2">
        <span className="text-2xl">🌿</span>
        <div>
          <h1 className="text-[28px] font-bold leading-tight text-ink">
            Snap. Sort. Report.
          </h1>
          <p className="text-sm text-muted">Keep your campus clean with AI.</p>
        </div>
      </header>

      {/* Stats */}
      <section className="mt-6 grid grid-cols-3 gap-3">
        <Stat label="Today" value={todayReports.length} accent="#1A1A1A" />
        <Stat label="Resolved" value={resolved} accent="#7DC142" />
        <Stat label="Pending" value={pending} accent="#E05C2A" />
      </section>

      {/* CTA */}
      <Link
        href="/report"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-base font-bold text-ink shadow-sm transition-transform duration-200 active:scale-[0.98]"
      >
        📸 Report a Bin
      </Link>

      {/* Recent */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">Recent Reports</h2>
          {reports.length > 0 && (
            <Link href="/history" className="text-xs font-semibold text-muted">
              See all
            </Link>
          )}
        </div>

        {reports.length === 0 ? (
          <div className="rounded-2xl bg-card p-8 text-center shadow-sm">
            <p className="text-3xl">🗑️</p>
            <p className="mt-2 text-sm font-semibold text-ink">No reports yet</p>
            <p className="mt-1 text-xs text-muted">
              Tap “Report a Bin” to log your first one.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.slice(0, 5).map((r) => (
              <ReportCard key={r.id} report={r} onToggleStatus={toggle} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-2xl bg-card p-3 text-center shadow-sm">
      <p className="text-2xl font-bold" style={{ color: accent }}>
        {value}
      </p>
      <p className="mt-0.5 text-xs font-medium text-muted">{label}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<main className="page px-5 pt-8" />}>
      <HomeContent />
    </Suspense>
  );
}
