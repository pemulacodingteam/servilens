import { TONE_BG, type Tone } from "@/components/app/tone";

const MAX_BARS = 10;

// Batang skor per kantor, naik dari dasar. Tinggi minimal 8% supaya skor kecil
// tetap terlihat.
export function MiniBars({
  bars,
}: {
  bars: readonly { score: number; tone: Tone }[];
}) {
  return (
    <div className="flex h-10 items-end gap-[3px]">
      {bars.slice(0, MAX_BARS).map((bar, index) => (
        <span
          // Urutan kantor stabil dan tidak berubah di sisi klien.
          key={index}
          className={`bar-rise w-[6px] rounded-[2px] ${TONE_BG[bar.tone]}`}
          style={{
            height: `${Math.max(8, bar.score)}%`,
            animationDelay: `${150 + index * 60}ms`,
          }}
        />
      ))}
    </div>
  );
}
