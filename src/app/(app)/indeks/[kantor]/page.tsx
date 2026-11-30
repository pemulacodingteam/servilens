import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { DashboardSection } from "@/components/app/dashboard-section";
import { DemoDataNotice } from "@/components/app/demo-data-notice";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { ShareButton } from "@/components/app/share-button";
import { BUTTON_PRIMARY, LINK_TEXT } from "@/components/app/styles";
import { OfficeStatsCard } from "@/components/stats/office-stats-card";
import { ReportProgress } from "@/components/stats/report-progress";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import { getServices } from "@/lib/services/queries";
import { buildOfficeStats, type OfficeStats } from "@/lib/stats/clarity";
import { isOfficeSlug, progressForOffice } from "@/lib/stats/office";
import type { GroupProgress } from "@/lib/stats/progress";
import {
  fetchOfficeBySlug,
  fetchProgressRows,
  fetchStatRows,
} from "@/lib/stats/queries";
import type { OfficeInfo } from "@/lib/stats/schema";
import { createAdminClient } from "@/lib/supabase/admin";

type Props = { params: Promise<{ kantor: string }> };

// Dihitung dari laporan terbaru pada setiap permintaan, seperti /indeks.
export const dynamic = "force-dynamic";

type OfficePage = {
  office: OfficeInfo;
  // Null bila kantor ini belum punya kelompok yang mencapai batas minimum.
  stats: OfficeStats | null;
  // Null bila progres gagal dimuat (mis. migrasi view belum dijalankan).
  progress: GroupProgress[] | null;
};

type LoadResult =
  | { status: "found"; data: OfficePage }
  | { status: "missing" }
  | { status: "error" };

// cache() agar generateMetadata dan halaman memakai satu hasil per permintaan.
const loadOffice = cache(async (slug: string): Promise<LoadResult> => {
  // Alamat yang bukan slug tidak perlu sampai ke basis data.
  if (!isOfficeSlug(slug)) return { status: "missing" };

  try {
    const client = createAdminClient();
    const office = await fetchOfficeBySlug(client, slug);
    if (office === null) return { status: "missing" };

    const serviceNames = Object.fromEntries(
      getServices().map((service) => [service.slug, service.name]),
    );
    const officeNames = { [office.id]: office.name };
    const [rows, progressRows] = await Promise.all([
      fetchStatRows(client, office.id),
      fetchProgressRows(client, office.id).catch((error: unknown) => {
        console.error("stats.progress_failed", { message: String(error) });
        return null;
      }),
    ]);

    return {
      status: "found",
      data: {
        office,
        stats:
          buildOfficeStats({ rows, officeNames, serviceNames })[0] ?? null,
        progress:
          progressRows === null
            ? null
            : progressForOffice({
                rows: progressRows,
                officeId: office.id,
                officeNames,
                serviceNames,
              }),
      },
    };
  } catch (error) {
    console.error("stats.office_load_failed", { message: String(error) });
    return { status: "error" };
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kantor } = await params;
  const result = await loadOffice(kantor);
  if (result.status !== "found") return { title: "Indeks kantor" };

  const { name, city } = result.data.office;
  return {
    title: `Indeks ${name}`,
    description: `Seberapa sering warga membayar sesuai tarif resmi di ${name}, ${city}.`,
  };
}

export default async function OfficeIndexPage({ params }: Props) {
  const { kantor } = await params;
  const result = await loadOffice(kantor);
  if (result.status === "missing") notFound();

  if (result.status === "error") {
    return (
      <>
        <PageIntro eyebrow="Indeks kantor" title="Indeks kantor" />
        <Panel id="gagal-memuat" title="Indeks belum bisa dimuat">
          <p className="text-sm leading-relaxed text-app-muted">
            Data belum bisa dibaca. Coba muat ulang halaman beberapa saat lagi.
          </p>
        </Panel>
        <p>
          <Link href="/indeks" className={LINK_TEXT}>
            Lihat semua kantor
          </Link>
        </p>
      </>
    );
  }

  const { office, stats, progress } = result.data;

  return (
    <>
      <PageIntro
        eyebrow="Indeks kantor"
        title={office.name}
        description={`${office.city}. Seberapa sering warga membayar sesuai tarif resmi di kantor ini.`}
      />

      <DemoDataNotice />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href="/lapor" className={BUTTON_PRIMARY}>
          Laporkan pengalamanmu
        </Link>
        <ShareButton
          title={`Indeks ${office.name} | Servilens`}
          text={`Seberapa jernih biaya layanan di ${office.name}? Lihat indeksnya dari laporan warga di Servilens.`}
        />
      </div>

      {stats !== null ? (
        <DashboardSection id="indeks-kantor" title="Indeks kantor ini">
          <OfficeStatsCard office={stats} />
        </DashboardSection>
      ) : (
        <Panel id="belum-ada" title="Belum ada indeks untuk kantor ini">
          <p className="max-w-[560px] text-sm leading-relaxed text-app-muted">
            Skor muncul setelah satu layanan di kantor ini punya minimal{" "}
            {MIN_REPORTS_FOR_STATS} laporan. Sebelum itu tidak ada angka yang
            ditampilkan, supaya tidak menyesatkan.
          </p>
        </Panel>
      )}

      {progress !== null && progress.length > 0 ? (
        <DashboardSection id="menuju-indeks" title="Menuju indeks">
          <ReportProgress
            progress={{ items: progress, totalGroups: progress.length }}
          />
        </DashboardSection>
      ) : null}

      <p>
        <Link href="/indeks" className={LINK_TEXT}>
          Lihat semua kantor
        </Link>
      </p>
    </>
  );
}
