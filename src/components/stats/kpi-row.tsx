import { StatCard } from "@/components/app/stat-card";
import type { OfficeStats, OverallStats } from "@/lib/stats/clarity";
import { BAND_TONE, COMPLIANCE_TONE } from "./band-style";
import { DonutChart } from "./donut-chart";
import { MiniBars } from "./mini-charts";

type Props = {
  offices: readonly OfficeStats[];
  overview: OverallStats;
  totalReports: number;
};

// Tiga kartu ringkasan dengan mini grafik. Skor gabungan sengaja tidak diulang
// di sini karena sudah menjadi sorotan di kartu "Kejernihan layanan". Tanpa
// pembanding minggu lalu karena riwayat belum disimpan, jadi tidak ada angka
// naik atau turun yang dikarang.
export function KpiRow({ offices, overview, totalReports }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2 app:grid-cols-1 app:gap-4 desk:grid-cols-3">
      <StatCard
        label="Kantor terukur"
        value={String(offices.length)}
        note="Sudah punya cukup laporan"
        href="#per-kantor"
        linkLabel="Lihat per kantor"
        delay={0}
        chart={
          <MiniBars
            bars={offices.map((office) => ({
              score: office.score,
              tone: BAND_TONE[office.band],
            }))}
          />
        }
      />
      <StatCard
        label="Laporan dihitung"
        value={String(overview.reportCount)}
        note={`${overview.compliantCount} sesuai tarif, ${overview.overCount} di atas tarif`}
        href="#kejernihan"
        linkLabel="Lihat sebarannya"
        delay={70}
        chart={
          <DonutChart
            size={52}
            thickness={15}
            slices={[
              {
                key: "compliant",
                value: overview.compliantCount,
                tone: COMPLIANCE_TONE.compliant,
              },
              {
                key: "over",
                value: overview.overCount,
                tone: COMPLIANCE_TONE.over,
              },
            ]}
          />
        }
      />
      <StatCard
        label="Laporan terkumpul"
        value={String(totalReports)}
        note="Semua yang masuk, termasuk yang belum tampil"
        href="/lapor"
        linkLabel="Laporkan pengalamanmu"
        delay={140}
      />
    </div>
  );
}
