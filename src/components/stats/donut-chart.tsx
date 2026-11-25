import { TONE_STROKE, type Tone } from "@/components/app/tone";
import { donutArcs } from "@/lib/stats/chart";

export type DonutSlice = { key: string; value: number; tone: Tone };

type Props = {
  slices: readonly DonutSlice[];
  size: number;
  // Tebal cincin dalam satuan viewBox 100.
  thickness: number;
};

// Donat dekoratif (aria-hidden). Tiap irisan adalah lingkaran dengan
// pathLength=100: stroke-dasharray menentukan panjang busur, stroke-dashoffset
// negatif menggesernya ke titik awal. Celah 200 mencegah pola berulang.
// Irisan menggambar bergiliran lewat .seg-draw.
export function DonutChart({ slices, size, thickness }: Props) {
  const arcs = donutArcs(slices);
  const radius = 50 - thickness / 2;
  const toneOf = (key: string): Tone =>
    slices.find((slice) => slice.key === key)?.tone ?? "primary";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="-rotate-90"
    >
      <circle
        cx={50}
        cy={50}
        r={radius}
        strokeWidth={thickness}
        className="fill-none stroke-app-tint"
      />
      {arcs.map((arc, index) => (
        <circle
          key={arc.key}
          cx={50}
          cy={50}
          r={radius}
          pathLength={100}
          strokeWidth={thickness}
          strokeDasharray={`${arc.length} 200`}
          strokeDashoffset={-arc.start}
          style={{ animationDelay: `${200 + index * 160}ms` }}
          className={`seg-draw fill-none ${TONE_STROKE[toneOf(arc.key)]}`}
        />
      ))}
    </svg>
  );
}
