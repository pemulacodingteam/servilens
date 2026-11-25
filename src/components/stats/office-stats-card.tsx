import { TONE_BG } from "@/components/app/tone";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";
import { formatDuration, formatFee } from "@/lib/format";
import {
  BAND_LABEL,
  clarityBand,
  type OfficeStats,
} from "@/lib/stats/clarity";
import { BAND_BADGE, BAND_TONE } from "./band-style";
import { ScoreRing } from "./score-ring";

export function OfficeStatsCard({
  office,
  index = 0,
}: {
  office: OfficeStats;
  index?: number;
}) {
  return (
    <Reveal className="h-full min-w-0" delay={(index % 2) * 90}>
      <article className="h-full min-w-0 rounded-[10px] border border-app-border bg-white shadow-card transition-[border-color,box-shadow] duration-200 hover:border-app-border-control hover:shadow-card-hover">
        <header className="flex items-start justify-between gap-4 border-b border-app-border-subtle px-4 py-3.5">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-app-text">
              {office.officeName}
            </h3>
            <p className="mt-0.5 text-xs text-app-muted">
              {office.reportCount} laporan dihitung
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <ScoreRing score={office.score} tone={BAND_TONE[office.band]}>
              <span className="text-[19px] font-bold leading-none tracking-[-0.02em] text-app-text tabular-nums">
                <CountUp value={office.score} />
              </span>
            </ScoreRing>
            <p
              className={`inline-block rounded-full px-2 py-px text-xs font-semibold ${BAND_BADGE[office.band]}`}
            >
              {BAND_LABEL[office.band]}
            </p>
          </div>
        </header>

        <ul className="flex flex-col px-4">
          {office.groups.map((group, groupIndex) => (
            <li
              key={`${group.serviceSlug}-${group.feeVariant}`}
              className="border-b border-app-border-subtle py-3 last:border-b-0"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[13px] font-medium text-app-text">
                  {group.serviceName}
                  {group.feeVariant !== group.serviceName
                    ? `, ${group.feeVariant}`
                    : ""}
                </p>
                <p className="shrink-0 text-[13px] font-semibold text-app-text tabular-nums">
                  <CountUp value={group.score} />%
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-app-border-subtle"
              >
                <div
                  className={`bar-grow h-full rounded-full ${TONE_BG[BAND_TONE[clarityBand(group.score)]]}`}
                  style={{
                    width: `${group.score}%`,
                    animationDelay: `${250 + groupIndex * 80}ms`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-xs leading-[1.5] text-app-muted">
                {group.reportCount - group.overOfficialCount} dari{" "}
                {group.reportCount} pelapor membayar sesuai tarif resmi (
                {formatFee(group.officialFeeIdr)}). Biaya yang biasa dibayar
                sekitar {formatFee(group.medianPaidIdr)}, prosesnya biasanya
                sekitar {formatDuration(group.medianDurationMinutes)} (nilai
                tengah).
              </p>
            </li>
          ))}
        </ul>
      </article>
    </Reveal>
  );
}
