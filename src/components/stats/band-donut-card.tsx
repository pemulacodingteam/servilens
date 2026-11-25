import { TONE_BG } from "@/components/app/tone";
import { CountUp } from "@/components/ui/count-up";
import { BAND_LABEL, countByBand, type OfficeStats } from "@/lib/stats/clarity";
import { BAND_TONE } from "./band-style";
import { DonutChart } from "./donut-chart";

// Kartu sebaran kantor per kategori bergaya "Total Visit" pada desain: angka
// total, rincian per pita, donat di kanan.
export function BandDonutCard({
  offices,
  reportCount,
}: {
  offices: readonly OfficeStats[];
  reportCount: number;
}) {
  const counts = countByBand(offices);

  return (
    <article className="h-full min-w-0 rounded-[10px] border border-app-border bg-white px-4 py-3.5 shadow-card">
      <h3 className="text-[13px] font-semibold text-app-text">
        Sebaran kantor
      </h3>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1 flex flex-wrap items-baseline gap-1">
            <span className="text-2xl font-bold leading-[1.1] tracking-[-0.02em] text-app-text tabular-nums">
              <CountUp value={offices.length} />
            </span>
            <span className="text-xs font-medium text-app-text-2">kantor</span>
          </p>
          <p className="text-[10.5px] text-app-muted">
            Dari {reportCount} laporan yang dihitung
          </p>

          <ul className="mt-3.5 flex flex-col gap-[7px]">
            {counts.map(({ band, count }) => (
              <li
                key={band}
                className="flex items-center justify-between gap-2.5 text-[10.5px]"
              >
                <span className="inline-flex items-center gap-1.5 text-app-muted">
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rounded-[2px] ${TONE_BG[BAND_TONE[band]]}`}
                  />
                  {BAND_LABEL[band]}
                </span>
                <span className="font-semibold text-app-text tabular-nums">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <DonutChart
          size={102}
          thickness={18}
          slices={counts.map(({ band, count }) => ({
            key: band,
            value: count,
            tone: BAND_TONE[band],
          }))}
        />
      </div>
    </article>
  );
}
