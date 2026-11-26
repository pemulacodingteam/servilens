import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import type { OfficeStats, OverallStats } from "@/lib/stats/clarity";
import { BAND_SUMMARY, BAND_TONE } from "./band-style";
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
    <div className="grid grid-cols-1 overflow-hidden rounded-card border border-app-border bg-white shadow-card wide:grid-cols-[31%_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col justify-between border-b border-app-border wide:border-b-0 wide:border-r">
        <div className="px-4 pb-3.5 pt-3.5">
          <h3 className="text-body-sm font-semibold text-app-text">
            Skor gabungan
          </h3>
          <ScoreGauge score={overview.score} tone={BAND_TONE[overview.band]} />
          <p className="mb-1 text-xs font-semibold text-app-heading">
            {summary.headline}
          </p>
          <p className="text-xs leading-[1.45] text-app-muted">
            {summary.copy}
          </p>
        </div>
        <Link
          href="/lapor"
          className="flex min-h-11 items-center justify-center gap-1.5 border-t border-app-border-subtle bg-app-subtle px-3.5 py-2 text-xs font-medium text-app-text-2 transition-colors duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-app-subtle-hover active:bg-app-subtle-hover app:min-h-0"
        >
          Laporkan pengalamanmu
          <ArrowRight size={13} />
        </Link>
      </div>

      <div className="min-w-0 px-[18px] pb-4 pt-3.5">
        <h3 className="text-body-sm font-semibold text-app-text">
          Laporan per layanan
        </h3>
        <ReportBlocks columns={columns} />
      </div>
    </div>
  );
}
