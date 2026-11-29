import Link from "next/link";
import { APP_CARD, LINK_TEXT } from "@/components/app/styles";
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
import { ConfidenceBadge } from "./confidence-badge";
import { ScoreRing } from "./score-ring";

// Satu kartu per kantor: kepala (cincin skor, nama, lencana pita), lalu satu
// blok per kelompok layanan dengan bilah skor dan empat angka pendukung.
export function OfficeStatsCard({
  office,
  index = 0,
  href,
}: {
  office: OfficeStats;
  index?: number;
  // Alamat halaman kantor. Dikosongkan di halaman kantor itu sendiri.
  href?: string;
}) {
  return (
    <Reveal className="h-full min-w-0" delay={(index % 3) * 90}>
      <article className={`${APP_CARD} flex h-full flex-col overflow-hidden`}>
        <header className="flex items-start gap-3 border-b border-app-border-subtle p-4">
          <ScoreRing
            size={56}
            score={office.score}
            tone={BAND_TONE[office.band]}
          >
            <span className="text-base font-bold leading-none tracking-tight text-app-text tabular-nums">
              <CountUp value={office.score} />
            </span>
          </ScoreRing>
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-base font-semibold leading-snug tracking-tight text-app-text">
              {office.officeName}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-xs text-app-muted">
                {office.reportCount} laporan dihitung
              </p>
              <p
                className={`rounded-full px-3 py-1 text-xs font-semibold ${BAND_BADGE[office.band]}`}
              >
                {BAND_LABEL[office.band]}
              </p>
            </div>
            <div className="mt-2">
              <ConfidenceBadge count={office.reportCount} />
            </div>
            {href ? (
              <Link href={href} className={`${LINK_TEXT} mt-1`}>
                Buka halaman kantor
                <span className="sr-only"> {office.officeName}</span>
              </Link>
            ) : null}
          </div>
        </header>

        <ul className="flex flex-1 flex-col divide-y divide-app-border-subtle">
          {office.groups.map((group, groupIndex) => (
            <li
              key={`${group.serviceSlug}-${group.feeVariant}`}
              className="p-4"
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
        <p className="min-w-0 break-words text-sm font-semibold leading-snug text-app-text">
          {title}
        </p>
        <p className="shrink-0 text-sm font-bold text-app-text tabular-nums">
          <CountUp value={group.score} />%
        </p>
      </div>
      <div className="mt-1">
        <ConfidenceBadge count={group.reportCount} />
      </div>
      <div
        aria-hidden="true"
        className="mt-2 h-2 overflow-hidden rounded-full bg-app-border-subtle"
      >
        <div
          className={`bar-grow h-full rounded-full ${TONE_BG[tone]}`}
          style={{
            width: `${group.score}%`,
            animationDelay: `${250 + groupIndex * 80}ms`,
          }}
        />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <Stat
          label="Sesuai tarif"
          value={`${compliant} dari ${group.reportCount}`}
        />
        <Stat label="Tarif resmi" value={formatFee(group.officialFeeIdr)} />
        <Stat
          label="Umumnya dibayar"
          value={formatFee(group.medianPaidIdr)}
          warn={paidAboveOfficial}
        />
        <Stat
          label="Umumnya proses"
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
    <div className="min-w-0">
      <dt className="text-xs text-app-muted">{label}</dt>
      <dd
        className={`mt-1 break-words text-sm font-semibold tabular-nums ${warn ? "text-warn" : "text-app-text"}`}
      >
        {value}
      </dd>
    </div>
  );
}
