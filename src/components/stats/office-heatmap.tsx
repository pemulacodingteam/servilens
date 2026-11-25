import { TONE_BG } from "@/components/app/tone";
import { scoreCells } from "@/lib/stats/chart";
import type { OfficeStats } from "@/lib/stats/clarity";
import { BAND_TONE } from "./band-style";

const CELLS = 10;
const ROW = "grid grid-cols-[150px_minmax(0,1fr)_40px] items-center gap-[5px]";
const CELL_GRID = "grid grid-cols-10 gap-[5px]";

// Meteran skor per kantor bergaya heatmap pada desain: sepuluh sel, tiap sel
// mewakili 10 poin. Sel terisi berwarna sesuai pita kejernihan. Sel dekoratif,
// nama kantor dan skor tetap sebagai teks.
export function OfficeHeatmap({
  offices,
}: {
  offices: readonly OfficeStats[];
}) {
  return (
    <article className="h-full min-w-0 rounded-[10px] border border-app-border bg-white px-4 py-3.5 shadow-card">
      <h3 className="text-[13px] font-semibold text-app-text">
        Skor per kantor
      </h3>

      <div className="mt-3 overflow-x-auto">
        <div className="min-w-[500px]">
          <div aria-hidden="true" className={`${ROW} pb-1`}>
            <span />
            <div className={CELL_GRID}>
              {Array.from({ length: CELLS }, (_, index) => (
                <span
                  key={index}
                  className="text-center text-[10.5px] text-app-muted tabular-nums"
                >
                  {(index + 1) * 10}
                </span>
              ))}
            </div>
            <span />
          </div>

          <ul className="flex flex-col gap-[5px]">
            {offices.map((office) => {
              const filled = scoreCells(office.score, CELLS);
              const tone = BAND_TONE[office.band];
              return (
                <li key={office.officeId} className={ROW}>
                  <span
                    title={office.officeName}
                    className="truncate pr-1.5 text-[11.5px] text-app-text-2"
                  >
                    {office.officeName}
                  </span>
                  <div aria-hidden="true" className={CELL_GRID}>
                    {Array.from({ length: CELLS }, (_, index) => (
                      <span
                        key={index}
                        style={
                          index < filled
                            ? { animationDelay: `${index * 45}ms` }
                            : undefined
                        }
                        className={`h-[26px] rounded-md ${
                          index < filled
                            ? `block-in ${TONE_BG[tone]}`
                            : "bg-app-tint"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-right text-xs font-semibold text-app-text tabular-nums">
                    {office.score}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </article>
  );
}
