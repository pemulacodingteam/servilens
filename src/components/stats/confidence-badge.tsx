import {
  CONFIDENCE_HINT,
  CONFIDENCE_LABEL,
  confidenceLevel,
  type ConfidenceLevel,
} from "@/lib/stats/confidence";

const FILLED: Record<ConfidenceLevel, number> = { awal: 1, cukup: 2, kuat: 3 };
const BAR_HEIGHT = ["h-1", "h-2", "h-3"] as const;

type Props = { count: number; showCount?: boolean };

// Tingkat data: tiga batang kecil (dekoratif) dan teksnya. Sengaja netral,
// tidak berwarna hijau atau merah, supaya tidak tertukar dengan pita skor.
export function ConfidenceBadge({ count, showCount = false }: Props) {
  const level = confidenceLevel(count);
  if (level === null) return null;
  const filled = FILLED[level];

  return (
    <p
      title={CONFIDENCE_HINT[level]}
      className="inline-flex items-center gap-2 text-xs text-app-text-2"
    >
      <span aria-hidden="true" className="flex items-end gap-1">
        {BAR_HEIGHT.map((height, index) => (
          <span
            key={height}
            className={`w-1 rounded-full ${height} ${
              index < filled ? "bg-app-text-2" : "bg-app-border-control"
            }`}
          />
        ))}
      </span>
      <span className="font-medium">{CONFIDENCE_LABEL[level]}</span>
      {showCount ? (
        <span className="text-app-muted tabular-nums">· {count} laporan</span>
      ) : null}
      <span className="sr-only">. {CONFIDENCE_HINT[level]}</span>
    </p>
  );
}
