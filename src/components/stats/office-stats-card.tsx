import { formatDuration, formatFee } from "@/lib/format";
import {
  BAND_LABEL,
  clarityBand,
  type ClarityBand,
  type OfficeStats,
} from "@/lib/stats/clarity";

const BADGE: Record<ClarityBand, string> = {
  jernih: "bg-app-success-bg text-app-success-text",
  "agak-keruh": "bg-[#fffaeb] text-[#93370d]",
  keruh: "bg-[#fef3f2] text-[#b42318]",
};

const BAR: Record<ClarityBand, string> = {
  jernih: "bg-[#12b76a]",
  "agak-keruh": "bg-[#f79009]",
  keruh: "bg-[#f04438]",
};

export function OfficeStatsCard({ office }: { office: OfficeStats }) {
  return (
    <article className="min-w-0 rounded-[10px] border border-app-border bg-white shadow-card">
      <header className="flex items-start justify-between gap-4 border-b border-app-border-subtle px-4 py-3.5">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-app-text">
            {office.officeName}
          </h3>
          <p className="mt-0.5 text-xs text-app-muted">
            {office.reportCount} laporan dihitung
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[27px] font-bold leading-none tracking-[-0.02em] text-app-text tabular-nums">
            {office.score}
          </p>
          <p
            className={`mt-1.5 inline-block rounded-full px-2 py-px text-xs font-semibold ${BADGE[office.band]}`}
          >
            {BAND_LABEL[office.band]}
          </p>
        </div>
      </header>

      <ul className="flex flex-col px-4">
        {office.groups.map((group) => {
          const band = clarityBand(group.score);
          return (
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
                  {group.score}%
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-app-border-subtle"
              >
                <div
                  className={`h-full rounded-full ${BAR[band]}`}
                  style={{ width: `${group.score}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs leading-[1.5] text-app-muted">
                {group.reportCount - group.overOfficialCount} dari{" "}
                {group.reportCount} pelapor membayar sesuai tarif resmi (
                {formatFee(group.officialFeeIdr)}). Biaya yang biasa dibayar sekitar{" "}
                {formatFee(group.medianPaidIdr)}, prosesnya biasanya sekitar{" "}
                {formatDuration(group.medianDurationMinutes)} (nilai tengah).
              </p>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
