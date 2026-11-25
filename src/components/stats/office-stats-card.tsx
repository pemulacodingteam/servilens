import { TONE_BG } from "@/components/app/tone";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";
import { formatDuration, formatFee } from "@/lib/format";
import {
  BAND_LABEL,
  clarityBand,
  type GroupStat,
  type OfficeStats,
} from "@/lib/stats/clarity";
import { BAND_BADGE, BAND_TONE } from "./band-style";
import { ScoreRing } from "./score-ring";

// Satu kartu per kantor: kepala (cincin skor, nama, lencana pita), lalu satu
// blok per kelompok layanan dengan bilah skor dan empat angka pendukung.
export function OfficeStatsCard({
  office,
  index = 0,
}: {
  office: OfficeStats;
  index?: number;
}) {
  return (
    <Reveal className="h-full min-w-0" delay={(index % 3) * 90}>
      <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-card border border-app-border bg-white shadow-card transition-[border-color,box-shadow] duration-200 hover:border-app-border-control hover:shadow-card-hover">
        <header className="flex items-center gap-3.5 border-b border-app-border-subtle px-4 py-3.5">
          <ScoreRing
            size={56}
            score={office.score}
            tone={BAND_TONE[office.band]}
          >
            <span className="text-base font-bold leading-none tracking-[-0.02em] text-app-text tabular-nums">
              <CountUp value={office.score} />
            </span>
          </ScoreRing>
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-sm font-semibold leading-snug tracking-[-0.01em] text-app-text">
              {office.officeName}
            </h3>
            <p className="mt-0.5 text-xs text-app-muted">
              {office.reportCount} laporan dihitung
            </p>
          </div>
          <p
            className={`shrink-0 self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ${BAND_BADGE[office.band]}`}
          >
            {BAND_LABEL[office.band]}
          </p>
        </header>

        <ul className="flex flex-1 flex-col divide-y divide-app-border-subtle">
          {office.groups.map((group, groupIndex) => (
            <li
              key={`${group.serviceSlug}-${group.feeVariant}`}
              className="px-4 py-3.5"
            >
              <GroupBlock group={group} groupIndex={groupIndex} />
            </li>
          ))}
        </ul>
      </article>
    </Reveal>
  );
}

function GroupBlock({
  group,
  groupIndex,
}: {
  group: GroupStat;
  groupIndex: number;
}) {
  const compliant = group.reportCount - group.overOfficialCount;
  const tone = BAND_TONE[clarityBand(group.score)];
  const paidAboveOfficial = group.medianPaidIdr > group.officialFeeIdr;
  const title =
    group.feeVariant !== group.serviceName
      ? `${group.serviceName}, ${group.feeVariant}`
      : group.serviceName;

  return (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 break-words text-body-sm font-semibold text-app-text">
          {title}
        </p>
        <p className="shrink-0 text-body-sm font-bold text-app-text tabular-nums">
          <CountUp value={group.score} />%
        </p>
      </div>
      <div
        aria-hidden="true"
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-app-border-subtle"
      >
        <div
          className={`bar-grow h-full rounded-full ${TONE_BG[tone]}`}
          style={{
            width: `${group.score}%`,
            animationDelay: `${250 + groupIndex * 80}ms`,
          }}
        />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        <Stat
          label="Sesuai tarif"
          value={`${compliant} dari ${group.reportCount}`}
        />
        <Stat label="Tarif resmi" value={formatFee(group.officialFeeIdr)} />
        <Stat
          label="Median dibayar"
          value={formatFee(group.medianPaidIdr)}
          warn={paidAboveOfficial}
        />
        <Stat
          label="Median proses"
          value={formatDuration(group.medianDurationMinutes)}
        />
      </dl>
    </>
  );
}

function Stat({
  label,
  value,
  warn = false,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-md bg-app-subtle px-2.5 py-1.5">
      <dt className="text-xs text-app-muted">{label}</dt>
      <dd
        className={`mt-0.5 break-words text-body-sm font-semibold tabular-nums ${warn ? "text-warn" : "text-app-text"}`}
      >
        {value}
      </dd>
    </div>
  );
}
