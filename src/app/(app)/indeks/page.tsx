import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { SegmentedBar } from "@/components/app/segmented-bar";
import { StatCard } from "@/components/app/stat-card";
import { OfficeStatsCard } from "@/components/stats/office-stats-card";
import { BAND_TONE } from "@/components/stats/band-style";
import { Reveal } from "@/components/ui/reveal";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import { getServices } from "@/lib/services/queries";
import {
  BAND_LABEL,
  buildOfficeStats,
  countByBand,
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
        description="Seberapa sering warga membayar sesuai tarif resmi di tiap kantor. Makin tinggi skornya, makin banyak pelapor yang membayar sesuai tarif. Skor baru tampil kalau laporannya sudah cukup."
      />

      {data === null ? (
        <Panel id="gagal-memuat" title="Indeks belum bisa dimuat">
          <p className="text-[13px] leading-[1.6] text-app-muted">
            Data belum bisa dibaca. Coba muat ulang halaman beberapa saat lagi.
          </p>
        </Panel>
      ) : (
        <Content data={data} />
      )}

      <Panel id="cara-menghitung" title="Cara menghitung">
        <ul className="flex flex-col gap-2 text-[13px] leading-[1.6] text-app-text-2">
          <li>
            Skor = dari 100 pelapor, berapa yang membayar sesuai tarif resmi
            atau lebih murah.
          </li>
          <li>
            Satu kombinasi kantor, layanan, dan jenis biaya dihitung sendiri.
            Skor kantor adalah gabungan semuanya.
          </li>
          <li>
            Tarif resmi dicatat saat laporan dikirim, jadi perbandingan tetap
            adil kalau tarif berubah kemudian.
          </li>
          <li>
            Warna: Jernih (90 ke atas), Agak keruh (70 sampai 89), Keruh (di
            bawah 70). Batas ini ditetapkan tim Servilens, bukan standar
            pemerintah.
          </li>
          <li>
            Angka baru tampil setelah minimal {MIN_REPORTS_FOR_STATS} laporan,
            supaya satu laporan tidak bisa menentukan nilai sebuah kantor.
          </li>
          <li>
            Lama proses hanya ditampilkan sebagai angka tengah dan belum ikut
            dinilai, karena standar waktu tiap kantor belum lengkap.
          </li>
          <li>
            Ini pengalaman warga, bukan hasil pemeriksaan. Skor rendah berarti
            ada pola yang perlu dicek, bukan bukti ada pelanggaran.
          </li>
        </ul>
      </Panel>
    </>
  );
}

function Content({ data }: { data: Loaded }) {
  const { offices, totalReports } = data;
  const countedReports = offices.reduce(
    (total, office) => total + office.reportCount,
    0,
  );

  if (offices.length === 0) {
    return (
      <Panel id="belum-ada" title="Belum ada indeks yang bisa ditampilkan">
        <p className="max-w-[560px] text-[13px] leading-[1.6] text-app-muted">
          Sampai sekarang baru {totalReports} laporan yang masuk. Skor muncul
          setelah satu kantor, layanan, dan jenis biaya punya minimal{" "}
          {MIN_REPORTS_FOR_STATS} laporan. Sebelum itu tidak ada angka yang
          ditampilkan, supaya tidak menyesatkan.
        </p>
        <Link
          href="/lapor"
          className="mt-3 inline-flex min-h-11 items-center rounded-md bg-app-primary px-3.5 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#1a50d9] app:min-h-9"
        >
          Laporkan pengalamanmu
        </Link>
      </Panel>
    );
  }

  return (
    <>
      <section
        aria-labelledby="ringkasan-title"
        className="grid grid-cols-1 gap-3.5 app:grid-cols-3"
      >
        <h2 id="ringkasan-title" className="sr-only">
          Ringkasan
        </h2>
        <StatCard
          label="Kantor terukur"
          value={String(offices.length)}
          note="Sudah punya cukup laporan"
          delay={0}
        />
        <StatCard
          label="Laporan dihitung"
          value={String(countedReports)}
          note="Dari kantor yang sudah tampil"
          delay={70}
        />
        <StatCard
          label="Laporan terkumpul"
          value={String(totalReports)}
          note="Semua yang masuk, termasuk yang belum tampil"
          delay={140}
        />
      </section>

      <Reveal>
        <Panel id="sebaran-kantor" title="Sebaran kantor menurut kategori">
          <SegmentedBar
            unit="kantor"
            segments={countByBand(offices).map(({ band, count }) => ({
              label: BAND_LABEL[band],
              value: count,
              tone: BAND_TONE[band],
            }))}
          />
        </Panel>
      </Reveal>

      <section aria-labelledby="per-kantor-title">
        <h2
          id="per-kantor-title"
          className="mb-2.5 text-[13.5px] font-semibold text-[#1f2937]"
        >
          Per kantor
        </h2>
        <div className="grid grid-cols-1 gap-3.5 wide:grid-cols-2">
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
