import type { CSSProperties } from "react";
import { TONE_STROKE, type Tone } from "@/components/app/tone";
import { CountUp } from "@/components/ui/count-up";

const ARC = "M 22 122 A 98 98 0 0 1 218 122";
const TICKS = "M 52 122 A 68 68 0 0 1 188 122";

type Props = { score: number; tone: Tone };

// Gauge setengah lingkaran mengikuti desain (jalur latar, busur aktif, cincin
// titik di dalam). pathLength=100 membuat panjang busur sama dengan skor, dan
// busur menggambar lewat .ring-draw. Gambar dekoratif, skor dibaca dari teks.
export function ScoreGauge({ score, tone }: Props) {
  const clamped = Math.min(100, Math.max(0, score));

  return (
    <div className="relative mx-auto my-3.5 w-full max-w-[226px]">
      <svg
        viewBox="0 0 240 132"
        aria-hidden="true"
        className="h-auto w-full overflow-visible"
      >
        <path
          d={ARC}
          pathLength={100}
          strokeWidth={28}
          className="fill-none stroke-app-tint"
        />
        {clamped > 0 ? (
          <path
            d={ARC}
            pathLength={100}
            strokeWidth={28}
            strokeDasharray={`${clamped} 200`}
            // Custom property tidak ada di tipe CSSProperties, sehingga perlu cast.
            style={{ "--ring-score": clamped } as CSSProperties}
            className={`ring-draw fill-none ${TONE_STROKE[tone]}`}
          />
        ) : null}
        <path
          d={TICKS}
          strokeWidth={4.5}
          strokeDasharray="1.8 3.2"
          className="fill-none stroke-app-primary/50"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="text-[25px] font-bold leading-none tracking-[-0.02em] text-app-text tabular-nums">
          <CountUp value={clamped} />%
        </p>
        <p className="mt-1 text-[10.5px] font-medium text-app-muted">
          dari 100 poin
        </p>
      </div>
    </div>
  );
}
