import type { Metadata } from "next";
import Link from "next/link";
import { DemoDataNotice } from "@/components/app/demo-data-notice";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { ShareButton } from "@/components/app/share-button";
import { ResponsiveDisclosure } from "@/components/app/responsive-disclosure";
import { BUTTON_PRIMARY } from "@/components/app/styles";
import { DashboardSection } from "@/components/app/dashboard-section";
import { KpiRow } from "@/components/stats/kpi-row";
import { OfficeHeatmap } from "@/components/stats/office-heatmap";
import { OfficeStatsCard } from "@/components/stats/office-stats-card";
import { BAND_BADGE } from "@/components/stats/band-style";
import { OverviewCard } from "@/components/stats/overview-card";
import { ReportProgress } from "@/components/stats/report-progress";
import { Reveal } from "@/components/ui/reveal";
import { CONFIDENCE_RANGE } from "@/lib/stats/confidence";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import { getServices } from "@/lib/services/queries";
import { officeLookups } from "@/lib/stats/office";
import { buildProgress, type ProgressSummary } from "@/lib/stats/progress";
import {
  BAND_LABEL,
  buildOfficeStats,
  summarizeOffices,
  type ClarityBand,
  type OfficeStats,
} from "@/lib/stats/clarity";
import {
  countApprovedReports,
  fetchOfficeDirectory,
  fetchProgressRows,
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

type Loaded = {
  offices: OfficeStats[];
  // id kantor ke slug, untuk tautan ke halaman per kantor.
  officeSlugs: Record<string, string>;
  totalReports: number;
  // Null bila progres gagal dimuat (mis. migrasi view belum dijalankan).
  // Indeks tetap tampil, hanya bagian "Menuju indeks" yang disembunyikan.
  progress: ProgressSummary | null;
};

async function load(): Promise<Loaded | null> {
  try {
    const client = createAdminClient();
    const [rows, directory, totalReports, progressRows] = await Promise.all([
      fetchStatRows(client),
      fetchOfficeDirectory(client),
      countApprovedReports(client),
      fetchProgressRows(client).catch((error: unknown) => {
        console.error("stats.progress_failed", { message: String(error) });
        return null;
      }),
    ]);
    const { names: officeNames, slugs: officeSlugs } =
      officeLookups(directory);
    const serviceNames = Object.fromEntries(
      getServices().map((service) => [service.slug, service.name]),
    );
    return {
      offices: buildOfficeStats({ rows, officeNames, serviceNames }),
      officeSlugs,
      totalReports,
      progress:
        progressRows === null
          ? null
          : buildProgress({ rows: progressRows, officeNames, serviceNames }),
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
        description="Seberapa sering warga membayar sesuai tarif resmi di tiap kantor."
      />

      {data === null ? (
        <Panel id="gagal-memuat" title="Indeks belum bisa dimuat">
          <p className="text-sm leading-relaxed text-app-muted">
            Data belum bisa dibaca. Coba muat ulang halaman beberapa saat lagi.
          </p>
        </Panel>
      ) : (
        <>
          <DemoDataNotice />
          <ShareButton
            title="Indeks Kejernihan | Servilens"
            text="Seberapa jernih biaya layanan publik di kotamu? Lihat Indeks Kejernihan dari laporan warga di Servilens."
          />
          <Content data={data} />
        </>
      )}

      <ResponsiveDisclosure id="cara-menghitung" title="Cara menghitung">
        <div className="grid gap-4 desk:grid-cols-[1.2fr_1fr]">
          <div className="rounded-field bg-app-subtle p-4">
            <p className="text-xs font-medium text-app-muted">Rumus skor</p>
            <p className="mt-2 text-base font-semibold leading-snug text-app-text">
              Pelapor yang membayar sesuai tarif resmi atau lebih murah, dibagi
              seluruh pelapor, dikali 100.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-app-muted">
              Tiap kombinasi kantor, layanan, dan keperluan dihitung sendiri.
              Skor kantor adalah gabungan semuanya.
            </p>
          </div>
          <ul className="flex flex-col justify-center gap-3">
            {BANDS.map((band) => (
              <li key={band.key} className="flex items-center gap-3">
                <span
                  className={`inline-block w-24 rounded-full px-3 py-1 text-center text-xs font-semibold ${BAND_BADGE[band.key]}`}
                >
                  {BAND_LABEL[band.key]}
                </span>
                <span className="text-sm text-app-text-2">{band.range}</span>
              </li>
            ))}
            <li className="text-xs leading-normal text-app-muted">
              Batas kategori ditetapkan tim Servilens, bukan standar pemerintah.
            </li>
          </ul>
        </div>

        <dl className="mt-4 grid gap-x-6 gap-y-4 border-t border-app-border-subtle pt-4 desk:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-app-text">
              Minimal {MIN_REPORTS_FOR_STATS} laporan
            </dt>
            <dd className="mt-1 text-xs leading-relaxed text-app-muted">
              Angka baru tampil setelah syarat ini terpenuhi, supaya satu
              laporan tidak bisa menentukan nilai sebuah kantor.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-app-text">
              Tarif dicatat saat lapor
            </dt>
            <dd className="mt-1 text-xs leading-relaxed text-app-muted">
              Perbandingan tetap adil kalau tarif resmi berubah kemudian.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-app-text">
              Arti angka “umumnya”
            </dt>
            <dd className="mt-1 text-xs leading-relaxed text-app-muted">
              Umumnya berarti nilai tengah: separuh pelapor membayar atau
              menunggu lebih dari itu, separuh kurang. Lama proses hanya
              ditampilkan dan belum ikut menentukan skor.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-app-text">
              Tingkat data
            </dt>
            <dd className="mt-1 text-xs leading-relaxed text-app-muted">
              Data awal ({CONFIDENCE_RANGE.awal}), data cukup (
              {CONFIDENCE_RANGE.cukup}), data kuat ({CONFIDENCE_RANGE.kuat}).
              Makin banyak laporan, makin kecil pengaruh satu laporan yang
              keliru. Laporan dengan angka tidak biasa ditahan dan diperiksa
              dulu, jadi belum ikut dihitung.
            </dd>
          </div>
        </dl>

        <p className="mt-4 rounded-field border border-app-border-subtle p-4 text-xs leading-relaxed text-app-muted">
          Ini pengalaman warga, bukan hasil pemeriksaan. Skor rendah berarti ada
          pola yang perlu dicek, bukan bukti ada pelanggaran.
        </p>
      </ResponsiveDisclosure>
    </>
  );
}

function Content({ data }: { data: Loaded }) {
  const { offices, officeSlugs, totalReports, progress } = data;
  const overview = summarizeOffices(offices);
  const progressSection =
    progress !== null && progress.items.length > 0 ? (
      <DashboardSection id="menuju-indeks" title="Menuju indeks">
        <ReportProgress progress={progress} />
      </DashboardSection>
    ) : null;

  if (offices.length === 0 || overview === null) {
    return (
      <>
        <Panel id="belum-ada" title="Belum ada indeks yang bisa ditampilkan">
          <p className="max-w-[560px] text-sm leading-relaxed text-app-muted">
            Sampai sekarang baru {totalReports} laporan yang masuk. Skor muncul
            setelah satu kantor, layanan, dan keperluan punya minimal{" "}
            {MIN_REPORTS_FOR_STATS} laporan. Sebelum itu tidak ada angka yang
            ditampilkan, supaya tidak menyesatkan.
          </p>
          <Link href="/lapor" className={`${BUTTON_PRIMARY} mt-4`}>
            Laporkan pengalamanmu
          </Link>
        </Panel>
        {progressSection}
      </>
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

      <DashboardSection id="per-kantor" title="Per kantor">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-4">
          {offices.map((office, index) => (
            <OfficeStatsCard
              key={office.officeId}
              office={office}
              index={index}
              href={
                officeSlugs[office.officeId]
                  ? `/indeks/${officeSlugs[office.officeId]}`
                  : undefined
              }
            />
          ))}
        </div>
      </DashboardSection>

      {progressSection}
    </>
  );
}
