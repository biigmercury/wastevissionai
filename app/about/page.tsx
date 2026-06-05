import Link from "next/link";

const STEPS = [
  { icon: "📷", title: "Snap", text: "Take a photo of any overflowing or mixed-waste bin on campus." },
  { icon: "🤖", title: "AI Analyzes", text: "WasteVision classifies the waste type, severity, and risk in seconds." },
  { icon: "📨", title: "Alert Sent", text: "A ready-to-send alert reaches the cleaning authority instantly." },
];

export default function AboutPage() {
  return (
    <main className="page px-5 pt-8">
      <header className="mb-6 flex items-center gap-2">
        <span className="text-2xl">🌿</span>
        <h1 className="text-[28px] font-bold leading-tight text-ink">
          About WasteVision
        </h1>
      </header>

      {/* Mission */}
      <section className="rounded-2xl bg-card p-5 shadow-sm">
        <h2 className="text-base font-semibold text-ink">Our mission</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          WasteVision AI turns every student into a sensor for a cleaner campus.
          By pairing a quick photo with on-device-grade AI classification, we
          help universities spot overflowing and improperly sorted bins before
          they become a health and environmental hazard.
        </p>
      </section>

      {/* How it works */}
      <section className="mt-6">
        <h2 className="mb-3 text-base font-semibold text-ink">How it works</h2>
        <div className="space-y-3">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-sm"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-primary/20 text-xl">
                {s.icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {i + 1}. {s.title}
                </p>
                <p className="text-xs text-muted">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SDG + campus */}
      <section className="mt-6 flex items-center gap-3 rounded-2xl bg-secondary/10 p-4">
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-secondary text-lg font-bold text-white">
          13
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">SDG 13 — Climate Action</p>
          <p className="text-xs text-muted">
            Smarter waste handling means lower emissions and a healthier campus.
          </p>
        </div>
      </section>

      <p className="mt-6 text-center text-xs font-medium text-muted">
        🏫 Built for the University of Ibadan
      </p>

      <Link
        href="/report"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-base font-bold text-ink shadow-sm transition-transform duration-200 active:scale-[0.98]"
      >
        📸 Report a Bin
      </Link>
    </main>
  );
}
