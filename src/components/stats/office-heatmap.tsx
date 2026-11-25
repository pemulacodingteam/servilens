import { TONE_BG } from "@/components/app/tone";
import { scoreCells } from "@/lib/stats/chart";
import type { OfficeStats } from "@/lib/stats/clarity";
import { BAND_TONE } from "./band-style";

const CELLS = 10;
// HP: nama dan skor di satu baris, sel di bawahnya. sm ke atas: tiga kolom sejajar.
const ROW =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 sm:grid-cols-[150px_minmax(0,1fr)_40px] sm:gap-[5px]";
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
    <article className="h-full min-w-0 rounded-card border border-app-border bg-white px-4 py-3.5 shadow-card">
      <h3 className="text-body-sm font-semibold text-app-text">
        Skor per kantor
      </h3>

      <div className="mt-3">
        <div
          aria-hidden="true"
          className="grid gap-[5px] pb-1 sm:grid-cols-[150px_minmax(0,1fr)_40px]"
        >
          <span className="hidden sm:block" />
          <div className={CELL_GRID}>
            {Array.from({ length: CELLS }, (_, index) => (
              <span
                key={index}
                className="text-center text-xs text-app-muted tabular-nums"
              >
                {(index + 1) * 10}
              </span>
            ))}
          </div>
          <span className="hidden sm:block" />
        </div>

        <ul className="flex flex-col gap-3 sm:gap-[5px]">
          {offices.map((office) => {
            const filled = scoreCells(office.score, CELLS);
            const tone = BAND_TONE[office.band];
            return (
              <li key={office.officeId} className={ROW}>
                <span
                  title={office.officeName}
                  className="col-start-1 row-start-1 min-w-0 break-words text-xs text-app-text-2 sm:truncate sm:pr-1.5"
                >
                  {office.officeName}
                </span>
                <div
                  aria-hidden="true"
                  className={`${CELL_GRID} col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1`}
                >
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
                <span className="col-start-2 row-start-1 text-right text-xs font-semibold text-app-text tabular-nums sm:col-start-3">
                  {office.score}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
