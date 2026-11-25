import { CountUp } from "@/components/ui/count-up";
import { TONE_BG, type Tone } from "./tone";

export type Segment = { label: string; value: number; tone: Tone };

type Props = { segments: readonly Segment[]; unit: string };

// Bilah proporsi bersegmen dengan legenda. Lebar segmen mengikuti nilai lewat
// flex-grow, jadi tidak ada pembulatan persen. Bilahnya dekoratif (aria-hidden),
// angka yang sama ada di legenda sebagai teks. Segmen tumbuh dari kiri lewat
// .bar-grow, bertahap per segmen.
export function SegmentedBar({ segments, unit }: Props) {
  const filled = segments.filter((segment) => segment.value > 0);
  if (filled.length === 0) return null;

  return (
    <div>
      <div aria-hidden="true" className="flex h-2.5 gap-0.5 overflow-hidden">
        {filled.map((segment, index) => (
          <div
            key={segment.label}
            className={`bar-grow rounded-full ${TONE_BG[segment.tone]}`}
            style={{
              flex: `${segment.value} 1 0%`,
              animationDelay: `${200 + index * 120}ms`,
            }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {segments.map((segment) => (
          <li
            key={segment.label}
            className="flex items-center gap-2 text-xs text-app-text-2"
          >
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ${TONE_BG[segment.tone]}`}
            />
            {segment.label}
            <span className="font-semibold text-app-text tabular-nums">
              <CountUp value={segment.value} />
            </span>
            {unit}
          </li>
        ))}
      </ul>
    </div>
  );
}
