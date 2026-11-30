import type { Metadata } from "next";
import Link from "next/link";
import { moderateReportAction } from "@/app/admin/(panel)/actions";
import { ActionButton } from "@/components/admin/action-button";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { SegmentedBar } from "@/components/app/segmented-bar";
import { StatCard } from "@/components/app/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { formatDateTimeJakarta } from "@/lib/admin/format";
import {
  fetchModerationSummary,
  fetchReportPage,
  type AdminReportRow,
  type ModerationSummary,
  type ReportPage,
} from "@/lib/admin/queries";
import {
  PAGE_SIZE,
  parseListParams,
  type ListParams,
  type StatusFilter,
} from "@/lib/admin/schema";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateId, formatDuration, formatRupiah } from "@/lib/format";
import { FLAG_LABEL, isFlagReason } from "@/lib/reports/plausibility";
import { getServiceBySlug } from "@/lib/services/queries";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Moderasi laporan" };

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{
    status?: string | string[];
    halaman?: string | string[];
  }>;
};

const FILTERS: readonly { value: StatusFilter; label: string }[] = [
  { value: "semua", label: "Semua" },
  { value: "pending", label: "Ditahan" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
];

function listHref(params: ListParams): string {
  const query = new URLSearchParams();
  if (params.status !== "semua") query.set("status", params.status);
  if (params.page > 1) query.set("halaman", String(params.page));
  const text = query.toString();
  return text === "" ? "/admin" : `/admin?${text}`;
}

export default async function AdminReportsPage({ searchParams }: Props) {
  await requireAdmin();
  const params = parseListParams(await searchParams);

  let data: { summary: ModerationSummary; page: ReportPage } | null = null;
  try {
    const client = createAdminClient();
    const [summary, page] = await Promise.all([
      fetchModerationSummary(client),
      fetchReportPage(client, params),
    ]);
    data = { summary, page };
  } catch (error) {
    console.error("admin.reports_failed", { message: String(error) });
  }

  return (
    <>
      <PageIntro
        eyebrow="Moderasi"
        title="Laporan warga"
        description="Laporan yang wajar langsung masuk ke indeks. Laporan dengan angka tidak biasa ditahan dulu: setujui bila masuk akal, tolak bila jelas palsu. Setiap perubahan tercatat di riwayat."
      />

      {data === null ? (
        <Panel id="gagal-memuat" title="Data belum bisa dimuat">
          <p className="text-body-sm leading-[1.6] text-app-muted">
            Muat ulang halaman beberapa saat lagi.
          </p>
        </Panel>
      ) : (
        <>
          <section
            aria-labelledby="ringkasan-title"
            className="grid grid-cols-1 gap-3.5 app:grid-cols-2 wide:grid-cols-5"
          >
            <h2 id="ringkasan-title" className="sr-only">
              Ringkasan
            </h2>
            <StatCard
              label="Total laporan"
              value={String(data.summary.total)}
              note="Semua yang pernah masuk"
              delay={0}
            />
            <StatCard
              label="Ditahan"
              value={String(data.summary.pending)}
              note="Menunggu pemeriksaan"
              delay={70}
            />
            <StatCard
              label="Disetujui"
              value={String(data.summary.approved)}
              note="Ikut dihitung di indeks"
              delay={140}
            />
            <StatCard
              label="Ditolak"
              value={String(data.summary.rejected)}
              note="Tidak dihitung di indeks"
              delay={210}
            />
            <StatCard
              label="24 jam terakhir"
              value={String(data.summary.last24h)}
              note="Laporan baru"
              delay={280}
            />
          </section>

          {data.summary.approved +
            data.summary.pending +
            data.summary.rejected >
          0 ? (
            <Reveal>
              <Panel id="komposisi-laporan" title="Komposisi laporan">
                <SegmentedBar
                  unit="laporan"
                  segments={[
                    {
                      label: "Disetujui",
                      value: data.summary.approved,
                      tone: "success",
                    },
                    {
                      label: "Ditahan",
                      value: data.summary.pending,
                      tone: "warning",
                    },
                    {
                      label: "Ditolak",
                      value: data.summary.rejected,
                      tone: "danger",
                    },
                  ]}
                />
              </Panel>
            </Reveal>
          ) : null}

          <ReportsTable params={params} page={data.page} />
        </>
      )}
    </>
  );
}

function ReportsTable({
  params,
  page,
}: {
  params: ListParams;
  page: ReportPage;
}) {
  const totalPages = Math.max(1, Math.ceil(page.total / PAGE_SIZE));

  return (
    <Panel id="daftar-laporan" title="Daftar laporan">
      <nav aria-label="Saring status" className="mb-3 flex flex-wrap gap-1">
        {FILTERS.map((filter) => {
          const active = params.status === filter.value;
          return (
            <Link
              key={filter.value}
              href={listHref({ status: filter.value, page: 1 })}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border px-3 text-xs font-semibold app:min-h-9 ${
                active
                  ? "border-app-primary bg-app-tint text-app-primary-ink"
                  : "border-app-border-control text-app-text-2 hover:bg-app-subtle"
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {page.rows.length === 0 ? (
        <p className="text-body-sm leading-[1.6] text-app-muted">
          {params.page > 1
            ? "Halaman ini kosong. Kembali ke halaman sebelumnya."
            : "Belum ada laporan untuk saringan ini."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-body-sm">
            <caption className="sr-only">
              Laporan warga, terbaru di atas. Halaman {params.page} dari{" "}
              {totalPages}.
            </caption>
            <thead>
              <tr className="border-b border-app-border text-xs text-app-muted">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Masuk
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Kantor dan layanan
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Dibayar
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Lama proses
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Tanggal mengurus
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Status
                </th>
                <th scope="col" className="py-2 font-medium">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {page.rows.map((row, index) => (
                <ReportRow
                  key={row.id}
                  row={row}
                  index={index}
                  officeName={
                    page.officeNames[row.office_id] ?? "Kantor tidak dikenal"
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination params={params} totalPages={totalPages} />
    </Panel>
  );
}

const STATUS_LABEL = {
  approved: "Disetujui",
  pending: "Ditahan",
  rejected: "Ditolak",
} as const;

const STATUS_STYLE = {
  approved: "bg-app-success-bg text-app-success-text",
  pending: "bg-warn-bg text-warn-strong",
  rejected: "bg-danger-bg text-danger",
} as const;

// Fade masuk berurutan, dibatasi supaya halaman panjang tidak menunggu lama.
const ROW_STAGGER_MS = 25;
const ROW_STAGGER_MAX_STEPS = 12;

function ReportRow({
  row,
  officeName,
  index,
}: {
  row: AdminReportRow;
  officeName: string;
  index: number;
}) {
  const serviceName =
    getServiceBySlug(row.service_slug)?.name ?? row.service_slug;
  const overOfficial =
    row.official_fee_idr !== null && row.paid_amount_idr > row.official_fee_idr;
  const rejected = row.status === "rejected";
  const pending = row.status === "pending";
  const target = `laporan ${officeName}, ${serviceName}`;

  return (
    <tr
      style={{
        animationDelay: `${Math.min(index, ROW_STAGGER_MAX_STEPS) * ROW_STAGGER_MS}ms`,
      }}
      className="row-in border-b border-app-border-subtle align-top last:border-b-0"
    >
      <td className="py-2.5 pr-3 text-xs text-app-text-2">
        {formatDateTimeJakarta(row.created_at)}
      </td>
      <td className="py-2.5 pr-3">
        <p className="font-medium text-app-text">{officeName}</p>
        <p className="mt-0.5 text-xs text-app-muted">
          {serviceName}
          {row.fee_variant !== serviceName ? `, ${row.fee_variant}` : ""}
        </p>
      </td>
      <td className="py-2.5 pr-3 tabular-nums">
        <p className="font-medium text-app-text">
          {formatRupiah(row.paid_amount_idr)}
        </p>
        <p className="mt-0.5 text-xs text-app-muted">
          {row.official_fee_idr === null
            ? "Tarif resmi tidak tercatat"
            : `Resmi ${formatRupiah(row.official_fee_idr)}`}
        </p>
        {overOfficial ? (
          <p className="mt-1 inline-block rounded-full bg-warn-bg px-2 py-px text-xs font-semibold text-warn-strong">
            Di atas tarif resmi
          </p>
        ) : null}
      </td>
      <td className="py-2.5 pr-3 tabular-nums">
        {formatDuration(row.duration_minutes)}
      </td>
      <td className="py-2.5 pr-3 text-xs text-app-text-2">
        {formatDateId(row.experienced_on)}
      </td>
      <td className="py-2.5 pr-3">
        <span
          className={`inline-block rounded-full px-2 py-px text-xs font-semibold ${STATUS_STYLE[row.status]}`}
        >
          {STATUS_LABEL[row.status]}
        </span>
        {pending && row.flag_reasons.length > 0 ? (
          <ul className="mt-1 flex flex-col gap-1 text-xs text-app-muted">
            {row.flag_reasons.map((reason) => (
              <li key={reason}>
                {isFlagReason(reason) ? FLAG_LABEL[reason] : reason}
              </li>
            ))}
          </ul>
        ) : null}
      </td>
      <td className="py-2.5">
        <div className="flex flex-wrap gap-2">
          {pending || rejected ? (
            <ActionButton
              action={moderateReportAction}
              fields={{ reportId: row.id, status: "approved" }}
              label={pending ? "Setujui" : "Pulihkan"}
              pendingLabel="Menyimpan..."
              describe={target}
              tone="neutral"
            />
          ) : null}
          {rejected ? null : (
            <ActionButton
              action={moderateReportAction}
              fields={{ reportId: row.id, status: "rejected" }}
              label="Tolak"
              pendingLabel="Menyimpan..."
              describe={target}
              tone="danger"
            />
          )}
        </div>
      </td>
    </tr>
  );
}

function Pagination({
  params,
  totalPages,
}: {
  params: ListParams;
  totalPages: number;
}) {
  if (totalPages <= 1 && params.page <= 1) return null;
  const link =
    "inline-flex min-h-11 items-center rounded-md border border-app-border-control px-3 text-xs font-semibold text-app-text hover:bg-app-subtle app:min-h-9";

  return (
    <nav
      aria-label="Halaman daftar"
      className="mt-3 flex flex-wrap items-center gap-3"
    >
      {params.page > 1 ? (
        <Link
          href={listHref({ ...params, page: params.page - 1 })}
          className={link}
        >
          Sebelumnya
        </Link>
      ) : null}
      <p className="text-xs text-app-muted">
        Halaman {params.page} dari {totalPages}
      </p>
      {params.page < totalPages ? (
        <Link
          href={listHref({ ...params, page: params.page + 1 })}
          className={link}
        >
          Berikutnya
        </Link>
      ) : null}
    </nav>
  );
}
