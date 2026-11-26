import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { DashboardSection } from "@/components/app/dashboard-section";
import { KpiRow } from "@/components/stats/kpi-row";
import { OfficeHeatmap } from "@/components/stats/office-heatmap";
import { OfficeStatsCard } from "@/components/stats/office-stats-card";
import { BAND_BADGE } from "@/components/stats/band-style";
import { OverviewCard } from "@/components/stats/overview-card";
import { Reveal } from "@/components/ui/reveal";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import { getServices } from "@/lib/services/queries";
import {
  BAND_LABEL,
  buildOfficeStats,
  summarizeOffices,
  type ClarityBand,
  type OfficeStats,
} from "@/lib/stats/clarity";
import {
  countApprovedReports,
  fetchOfficeNames,
  fetchStatRows,
} from "@/lib/stats/queries";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Indeks Kejernihan",
  description:
    "Seberapa sering pelapor membayar sesuai tarif resmi, per kantor dan layanan.",
};

// Dihitung dari laporan terbaru pada setiap permintaan.
export const dynamic = "force-dynamic";

const BANDS: readonly { key: ClarityBand; range: string }[] = [
  { key: "jernih", range: "Skor 90 ke atas" },
  { key: "agak-keruh", range: "Skor 70 sampai 89" },
  { key: "keruh", range: "Skor di bawah 70" },
];

type Loaded = { offices: OfficeStats[]; totalReports: number };

async function load(): Promise<Loaded | null> {
  try {
    const client = createAdminClient();
    const [rows, officeNames, totalReports] = await Promise.all([
      fetchStatRows(client),
      fetchOfficeNames(client),
      countApprovedReports(client),
    ]);
    const serviceNames = Object.fromEntries(
      getServices().map((service) => [service.slug, service.name]),
    );
    return {
      offices: buildOfficeStats({ rows, officeNames, serviceNames }),
      totalReports,
    };
  } catch (error) {
    console.error("stats.load_failed", { message: String(error) });
    return null;
  }
}

export default async function IndexPage() {
  const data = await load();

  return (
    <>
      <PageIntro
        eyebrow="Indeks Kejernihan"
        title="Seberapa jernih layanan publik di kotamu"
        description="Seberapa sering warga membayar sesuai tarif resmi di tiap kantor. Skor baru tampil setelah laporannya cukup."
      />

      {data === null ? (
        <Panel id="gagal-memuat" title="Indeks belum bisa dimuat">
          <p className="text-body-sm leading-[1.6] text-app-muted">
            Data belum bisa dibaca. Coba muat ulang halaman beberapa saat lagi.
          </p>
        </Panel>
      ) : (
        <Content data={data} />
      )}

      <Panel id="cara-menghitung" title="Cara menghitung">
        <div className="grid gap-4 desk:grid-cols-[1.2fr_1fr]">
          <div className="rounded-md bg-app-subtle px-4 py-3.5">
            <p className="text-xs font-medium text-app-muted">Rumus skor</p>
            <p className="mt-1 text-body-md font-semibold leading-snug text-app-text">
              Pelapor yang membayar sesuai tarif resmi atau lebih murah, dibagi
              seluruh pelapor, dikali 100.
            </p>
            <p className="mt-2 text-xs leading-[1.6] text-app-muted">
              Tiap kombinasi kantor, layanan, dan jenis biaya dihitung sendiri.
              Skor kantor adalah gabungan semuanya.
            </p>
          </div>
          <ul className="flex flex-col justify-center gap-2">
            {BANDS.map((band) => (
              <li key={band.key} className="flex items-center gap-3">
                <span
                  className={`inline-block w-24 rounded-full px-2.5 py-0.5 text-center text-xs font-semibold ${BAND_BADGE[band.key]}`}
                >
                  {BAND_LABEL[band.key]}
                </span>
                <span className="text-body-sm text-app-text-2">
                  {band.range}
                </span>
              </li>
            ))}
            <li className="text-xs leading-[1.5] text-app-muted">
              Batas pita ditetapkan tim Servilens, bukan standar pemerintah.
            </li>
          </ul>
        </div>

        <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-app-border-subtle pt-4 desk:grid-cols-3">
          <div>
            <dt className="text-body-sm font-semibold text-app-text">
              Minimal {MIN_REPORTS_FOR_STATS} laporan
            </dt>
            <dd className="mt-1 text-xs leading-[1.6] text-app-muted">
              Angka baru tampil setelah syarat ini terpenuhi, supaya satu
              laporan tidak bisa menentukan nilai sebuah kantor.
            </dd>
          </div>
          <div>
            <dt className="text-body-sm font-semibold text-app-text">
              Tarif dicatat saat lapor
            </dt>
            <dd className="mt-1 text-xs leading-[1.6] text-app-muted">
              Perbandingan tetap adil kalau tarif resmi berubah kemudian.
            </dd>
          </div>
          <div>
            <dt className="text-body-sm font-semibold text-app-text">
              Median dan lama proses
            </dt>
            <dd className="mt-1 text-xs leading-[1.6] text-app-muted">
              Median adalah nilai tengah. Lama proses hanya ditampilkan dan
              belum ikut menentukan skor.
            </dd>
          </div>
        </dl>

        <p className="mt-4 rounded-md border border-app-border-subtle px-3.5 py-2.5 text-xs leading-[1.6] text-app-muted">
          Ini pengalaman warga, bukan hasil pemeriksaan. Skor rendah berarti ada
          pola yang perlu dicek, bukan bukti ada pelanggaran.
        </p>
      </Panel>
    </>
  );
}

function Content({ data }: { data: Loaded }) {
  const { offices, totalReports } = data;
  const overview = summarizeOffices(offices);

  if (offices.length === 0 || overview === null) {
    return (
      <Panel id="belum-ada" title="Belum ada indeks yang bisa ditampilkan">
        <p className="max-w-[560px] text-body-sm leading-[1.6] text-app-muted">
          Sampai sekarang baru {totalReports} laporan yang masuk. Skor muncul
          setelah satu kantor, layanan, dan jenis biaya punya minimal{" "}
          {MIN_REPORTS_FOR_STATS} laporan. Sebelum itu tidak ada angka yang
          ditampilkan, supaya tidak menyesatkan.
        </p>
        <Link
          href="/lapor"
          className="mt-3 inline-flex min-h-11 items-center rounded-md bg-app-primary px-3.5 text-body-sm font-semibold text-white transition-colors duration-150 hover:bg-app-primary-hover app:min-h-9"
        >
          Laporkan pengalamanmu
        </Link>
      </Panel>
    );
  }

  return (
    <>
      <DashboardSection id="ringkasan" title="Ringkasan">
        <KpiRow
          offices={offices}
          overview={overview}
          totalReports={totalReports}
        />
      </DashboardSection>

      <DashboardSection id="kejernihan" title="Kejernihan layanan">
        <Reveal>
          <OverviewCard overview={overview} offices={offices} />
        </Reveal>
      </DashboardSection>

      <DashboardSection id="perbandingan" title="Perbandingan kantor">
        <Reveal className="min-w-0">
          <OfficeHeatmap offices={offices} />
        </Reveal>
      </DashboardSection>

      <section id="per-kantor" aria-labelledby="per-kantor-title">
        <h2
          id="per-kantor-title"
          className="mb-2.5 text-body-sm font-semibold text-app-heading"
        >
          Per kantor
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-3.5">
          {offices.map((office, index) => (
            <OfficeStatsCard
              key={office.officeId}
              office={office}
              index={index}
            />
          ))}
        </div>
      </section>
    </>
  );
}
