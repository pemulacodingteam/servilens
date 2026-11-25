import type { CSSProperties, ReactNode } from "react";
import { TONE_STROKE, type Tone } from "@/components/app/tone";

type Props = {
  score: number;
  tone: Tone;
  size?: number;
  // Isi di tengah cincin (angka skor).
  children: ReactNode;
};

const CENTER = 28;
const RADIUS = 24;
const STROKE_WIDTH = 6;

// Cincin skor 0 sampai 100. pathLength=100 membuat panjang busur sama dengan
// skor, tanpa hitung keliling. Gap 200 (lebih panjang dari lingkaran) menjaga
// busur tidak mengulang saat dashoffset dianimasikan (lihat @keyframes ring).
// Cincin dekoratif: skor dibacakan lewat teks di dalam children.
export function ScoreRing({ score, tone, size = 68, children }: Props) {
  const clamped = Math.min(100, Math.max(0, score));

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 56 56"
        aria-hidden="true"
        className="size-full -rotate-90"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          strokeWidth={STROKE_WIDTH}
          className="fill-none stroke-app-border"
        />
        {clamped > 0 ? (
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            pathLength={100}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={`${clamped} 200`}
            // Custom property tidak ada di tipe CSSProperties, sehingga perlu cast.
            style={{ "--ring-score": clamped } as CSSProperties}
            className={`ring-draw fill-none ${TONE_STROKE[tone]}`}
          />
        ) : null}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
