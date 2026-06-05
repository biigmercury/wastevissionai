"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { saveReport, type Severity } from "@/lib/storage";
import SeverityBadge from "@/components/SeverityBadge";
import WasteTypeBadge from "@/components/WasteTypeBadge";

type AnalysisResult = {
  waste_type: string;
  severity: Severity;
  is_mixed_waste: boolean;
  overflow_detected: boolean;
  recommended_action: string;
  alert_message: string;
};

export default function ReportPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [imageDataUrl, setImageDataUrl] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [draft, setDraft] = useState("");

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setMimeType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = () => setImageDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function analyze() {
    if (!imageDataUrl) {
      setError("Please add a photo of the bin first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const imageBase64 = imageDataUrl.split(",")[1] ?? "";
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType, location }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }
      setResult(data as AnalysisResult);
      setDraft(data.alert_message ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function sendAlert() {
    if (!result) return;
    saveReport({
      location,
      imageDataUrl,
      waste_type: result.waste_type,
      severity: result.severity,
      is_mixed_waste: result.is_mixed_waste,
      overflow_detected: result.overflow_detected,
      recommended_action: result.recommended_action,
      alert_message: draft,
    });
    router.push("/?sent=1");
  }

  return (
    <main className="page px-5 pt-8">
      <header className="mb-6">
        <h1 className="text-[28px] font-bold leading-tight text-ink">
          Report a Bin
        </h1>
        <p className="text-sm text-muted">
          Snap a photo and let AI classify the waste.
        </p>
      </header>

      {/* Upload zone */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onFile}
      />
      <button
        onClick={() => fileRef.current?.click()}
        className="block w-full overflow-hidden rounded-2xl border-2 border-dashed border-black/15 bg-card transition-colors duration-200 hover:border-primary"
      >
        {imageDataUrl ? (
          <span className="block aspect-square w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageDataUrl}
              alt="Selected waste"
              className="h-full w-full object-cover"
            />
          </span>
        ) : (
          <span className="flex aspect-square w-full flex-col items-center justify-center gap-3 text-muted">
            <span className="text-4xl">📷</span>
            <span className="text-sm font-semibold">Tap to upload a photo</span>
            <span className="text-xs">JPG, PNG or WEBP</span>
          </span>
        )}
      </button>
      {imageDataUrl && (
        <button
          onClick={() => fileRef.current?.click()}
          className="mt-2 text-xs font-semibold text-muted"
        >
          Change photo
        </button>
      )}

      {/* Location */}
      <div className="mt-6">
        <label className="mb-1.5 block text-sm font-semibold text-ink">
          Where is this bin?
        </label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Main Gate, Faculty of Science Block A"
          className="w-full rounded-2xl border border-black/10 bg-card px-4 py-3.5 text-sm text-ink outline-none transition-colors duration-200 placeholder:text-muted focus:border-primary"
        />
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {/* Analyze */}
      <button
        onClick={analyze}
        disabled={loading}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-base font-bold text-ink shadow-sm transition-transform duration-200 active:scale-[0.98] disabled:opacity-60"
      >
        {loading ? "Analyzing…" : "Analyze Waste"}
      </button>

      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-8 py-7 shadow-sheet">
            <span className="relative flex h-12 w-12">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl">
                🌿
              </span>
            </span>
            <p className="text-sm font-semibold text-ink">
              WasteVision AI is analyzing…
            </p>
          </div>
        </div>
      )}

      {/* Result bottom sheet */}
      {result && (
        <ResultSheet
          result={result}
          draft={draft}
          setDraft={setDraft}
          onClose={() => setResult(null)}
          onSend={sendAlert}
        />
      )}
    </main>
  );
}

function ResultSheet({
  result,
  draft,
  setDraft,
  onClose,
  onSend,
}: {
  result: AnalysisResult;
  draft: string;
  setDraft: (v: string) => void;
  onClose: () => void;
  onSend: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/40 animate-fade-in"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[430px] animate-slide-up rounded-t-3xl bg-card p-5 pb-8 shadow-sheet">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-black/10" />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">AI Classification</h2>
          <SeverityBadge severity={result.severity} />
        </div>

        <div className="mt-4 space-y-3">
          <Row label="Waste type">
            <WasteTypeBadge type={result.waste_type} />
          </Row>

          {result.is_mixed_waste && (
            <div className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">
              ⚠️ Mixed waste detected
            </div>
          )}

          {result.overflow_detected && (
            <div className="rounded-xl bg-primary/15 px-4 py-3 text-sm font-semibold text-[#8a7406]">
              🚨 Bin overflow detected
            </div>
          )}

          <div className="rounded-xl bg-background px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Recommended action
            </p>
            <p className="mt-1 text-sm text-ink">{result.recommended_action}</p>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              Alert message (editable)
            </p>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-ink outline-none focus:border-secondary"
            />
          </div>
        </div>

        <button
          onClick={onSend}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-secondary py-4 text-base font-bold text-white shadow-sm transition-transform duration-200 active:scale-[0.98]"
        >
          Send Alert
        </button>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-muted">{label}</span>
      {children}
    </div>
  );
}
