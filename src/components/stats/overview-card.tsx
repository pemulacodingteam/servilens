import Link from "next/link";
import { APP_CARD } from "@/components/app/styles";
import { ArrowRight } from "@/components/ui/icons";
import type { OfficeStats, OverallStats } from "@/lib/stats/clarity";
import { BAND_SUMMARY, BAND_TONE } from "./band-style";
import { ConfidenceBadge } from "./confidence-badge";
import { ReportBlocks, type BlockColumn } from "./report-blocks";
import { ScoreGauge } from "./score-gauge";

function toColumns(offices: readonly OfficeStats[]): BlockColumn[] {
  return offices.flatMap((office) =>
    office.groups.map((group) => {
      const hasVariant = group.feeVariant !== group.serviceName;
      return {
        key: `${office.officeId}-${group.serviceSlug}-${group.feeVariant}`,
        label: hasVariant ? group.feeVariant : group.serviceName,
        officeName: office.officeName,
        serviceName: hasVariant
          ? `${group.serviceName}, ${group.feeVariant}`
          : group.serviceName,
        compliant: group.reportCount - group.overOfficialCount,
        over: group.overOfficialCount,
        score: group.score,
        officialFeeIdr: group.officialFeeIdr,
        medianPaidIdr: group.medianPaidIdr,
        medianDurationMinutes: group.medianDurationMinutes,
      };
    }),
  );
}

// Kartu gabungan seperti "Report Weekly" pada desain: gauge skor gabungan di
// kiri, grafik blok laporan per kelompok di kanan.
export function OverviewCard({
  overview,
  offices,
}: {
  overview: OverallStats;
  offices: readonly OfficeStats[];
}) {
  const summary = BAND_SUMMARY[overview.band];
  const columns = toColumns(offices);

  return (
    <div
      className={`${APP_CARD} grid grid-cols-1 overflow-hidden wide:grid-cols-[31%_minmax(0,1fr)]`}
    >
      <div className="flex min-w-0 flex-col justify-between border-b border-app-border wide:border-b-0 wide:border-r">
        <div className="p-4 app:p-6">
          <h3 className="text-sm font-semibold text-app-text">
            Skor gabungan
          </h3>
          <ScoreGauge score={overview.score} tone={BAND_TONE[overview.band]} />
          <p className="mb-1 text-center text-sm font-semibold text-app-heading wide:text-left">
            {summary.headline}
          </p>
          <p className="text-center text-xs leading-normal text-app-muted wide:text-left">
            {summary.copy}
          </p>
          <div className="mt-3 flex justify-center wide:justify-start">
            <ConfidenceBadge count={overview.reportCount} showCount />
          </div>
        </div>
        <Link
          href="/lapor"
          className="hidden min-h-10 items-center justify-center gap-2 border-t border-app-border-subtle bg-app-subtle px-4 py-2 text-xs font-medium text-app-text-2 transition-colors duration-150 hover:bg-app-subtle-hover active:bg-app-subtle-hover focus-visible:outline-2 -outline-offset-2 focus-visible:outline-app-primary app:flex"
        >
          Laporkan pengalamanmu
          <ArrowRight size={12} />
        </Link>
      </div>

      <div className="min-w-0 p-4 app:p-6">
        <h3 className="text-sm font-semibold text-app-text">
          Laporan per layanan
        </h3>
        <ReportBlocks columns={columns} />
      </div>
    </div>
  );
}
