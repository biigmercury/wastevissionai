"use client";

import { timeAgo, type WasteReport } from "@/lib/storage";
import { SeverityDot } from "./SeverityBadge";
import WasteTypeBadge from "./WasteTypeBadge";

type Props = {
  report: WasteReport;
  onToggleStatus?: (id: string) => void;
};

export default function ReportCard({ report, onToggleStatus }: Props) {
  return (
    <div className="flex gap-3 rounded-2xl bg-card p-3 shadow-sm transition-shadow duration-200">
      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-background">
        {report.imageDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={report.imageDataUrl}
            alt={report.waste_type}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            🗑️
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-ink">
            {report.location || "Unknown location"}
          </p>
          <SeverityDot severity={report.severity} />
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <WasteTypeBadge type={report.waste_type} />
          {report.is_mixed_waste && report.waste_type !== "Mixed" && (
            <span className="text-xs font-semibold text-danger">⚠️ Mixed</span>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-muted">{timeAgo(report.timestamp)}</span>
          {onToggleStatus ? (
            <button
              onClick={() => onToggleStatus(report.id)}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-200 ${
                report.status === "resolved"
                  ? "bg-secondary/15 text-secondary"
                  : "bg-primary/20 text-[#8a7406]"
              }`}
            >
              {report.status === "resolved" ? "✓ Resolved" : "Pending"}
            </button>
          ) : (
            <span
              className={`text-xs font-semibold ${
                report.status === "resolved" ? "text-secondary" : "text-muted"
              }`}
            >
              {report.status === "resolved" ? "✓ Resolved" : "Pending"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
