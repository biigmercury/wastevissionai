export type Severity = "low" | "medium" | "high";
export type Status = "pending" | "resolved";

export type WasteReport = {
  id: string;
  location: string;
  imageDataUrl: string;
  waste_type: string;
  severity: Severity;
  is_mixed_waste: boolean;
  overflow_detected: boolean;
  recommended_action: string;
  alert_message: string;
  status: Status;
  timestamp: string; // ISO string
};

const KEY = "wastevision_reports";

export function getReports(): WasteReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WasteReport[];
    // Newest first
    return parsed.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  } catch {
    return [];
  }
}

export function saveReport(
  report: Omit<WasteReport, "id" | "timestamp" | "status"> &
    Partial<Pick<WasteReport, "id" | "timestamp" | "status">>
): WasteReport {
  const full: WasteReport = {
    id: report.id ?? crypto.randomUUID(),
    timestamp: report.timestamp ?? new Date().toISOString(),
    status: report.status ?? "pending",
    location: report.location,
    imageDataUrl: report.imageDataUrl,
    waste_type: report.waste_type,
    severity: report.severity,
    is_mixed_waste: report.is_mixed_waste,
    overflow_detected: report.overflow_detected,
    recommended_action: report.recommended_action,
    alert_message: report.alert_message,
  };
  const reports = getReports();
  reports.unshift(full);
  localStorage.setItem(KEY, JSON.stringify(reports));
  return full;
}

export function updateStatus(id: string, status: Status): void {
  const reports = getReports().map((r) =>
    r.id === id ? { ...r, status } : r
  );
  localStorage.setItem(KEY, JSON.stringify(reports));
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}
