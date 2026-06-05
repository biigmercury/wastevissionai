const TYPE_COLORS: Record<string, { text: string; bg: string }> = {
  Plastic: { text: "#1d63c2", bg: "#e1ecfb" },
  Organic: { text: "#4d7d22", bg: "#eef6e4" },
  Paper: { text: "#8a6d3b", bg: "#f4ecdd" },
  Glass: { text: "#1a8a8a", bg: "#dcf2f2" },
  Metal: { text: "#5a5a5a", bg: "#eaeaea" },
  Hazardous: { text: "#b83f12", bg: "#fbe4da" },
  Mixed: { text: "#c2620f", bg: "#fbeede" },
  Unknown: { text: "#6a6a6a", bg: "#ededed" },
};

export default function WasteTypeBadge({ type }: { type: string }) {
  const c = TYPE_COLORS[type] ?? TYPE_COLORS.Unknown;
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ color: c.text, backgroundColor: c.bg }}
    >
      {type}
    </span>
  );
}
