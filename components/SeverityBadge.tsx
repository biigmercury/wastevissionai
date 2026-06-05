import type { Severity } from "@/lib/storage";

const CONFIG: Record<
  Severity,
  { label: string; dot: string; text: string; bg: string }
> = {
  low: { label: "Low", dot: "#7DC142", text: "#4d7d22", bg: "#eef6e4" },
  medium: { label: "Medium", dot: "#E8C840", text: "#8a7406", bg: "#fbf4d6" },
  high: { label: "High", dot: "#E05C2A", text: "#b83f12", bg: "#fbe4da" },
};

export function SeverityDot({ severity }: { severity: Severity }) {
  return (
    <span
      className="inline-block h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: CONFIG[severity].dot }}
      aria-label={`${CONFIG[severity].label} severity`}
    />
  );
}

export default function SeverityBadge({ severity }: { severity: Severity }) {
  const c = CONFIG[severity];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ color: c.text, backgroundColor: c.bg }}
    >
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: c.dot }}
      />
      {c.label}
    </span>
  );
}
