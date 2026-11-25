import type { Metadata } from "next";
import { preconnect } from "react-dom";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { ReportForm } from "@/components/reports/report-form";
import { getServiceBySlug, getServices } from "@/lib/services/queries";
import { shiftIsoDate, todayInJakarta } from "@/lib/reports/dates";
import { MAX_REPORT_AGE_DAYS } from "@/lib/reports/constants";
import { listOfficesByService } from "@/lib/offices/queries";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Laporan pengalaman",
  description:
    "Laporkan biaya dan lama proses yang kamu alami saat mengurus layanan publik, tanpa akun dan tanpa nama.",
};

// Daftar kantor dibaca dari basis data saat permintaan, bukan saat build.
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ layanan?: string | string[] }> };

// Turnstile dimuat dari origin ini. Preconnect hanya di halaman yang memakainya.
const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

export default async function ReportPage({ searchParams }: Props) {
  preconnect(TURNSTILE_ORIGIN);
  const { layanan } = await searchParams;
  const initialServiceSlug =
    typeof layanan === "string" && getServiceBySlug(layanan) ? layanan : "";

  const today = todayInJakarta(new Date());
  const services = getServices().map((service) => ({
    slug: service.slug,
    name: service.name,
    feeLabels: service.fees.map((fee) => fee.label),
  }));

  let officesByService = null;
  try {
    officesByService = await listOfficesByService(createAdminClient());
  } catch (error) {
    console.error("report.offices_failed", { message: String(error) });
  }

  return (
    <>
      <PageIntro
        eyebrow="Laporan pengalaman"
        title="Laporkan pengalamanmu mengurus layanan publik"
        description="Dua angka saja: berapa yang kamu bayar dan berapa lama prosesnya. Laporan dibandingkan dengan ketentuan resmi, dan tidak pernah memuat nama petugas."
      />
      {officesByService === null ? (
        <Panel id="gagal-memuat" title="Form belum bisa dibuka">
          <p className="text-body-sm leading-[1.6] text-app-muted">
            Daftar kantor belum bisa dimuat. Coba muat ulang halaman beberapa
            saat lagi.
          </p>
        </Panel>
      ) : (
        <ReportForm
          services={services}
          officesByService={officesByService}
          initialServiceSlug={initialServiceSlug}
          minDate={shiftIsoDate(today, -MAX_REPORT_AGE_DAYS)}
          maxDate={today}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
        />
      )}
    </>
  );
}
