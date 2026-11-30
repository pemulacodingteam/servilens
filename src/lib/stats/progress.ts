import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import type { ProgressRow } from "./schema";

// Jumlah kelompok yang ditampilkan sekaligus. Sisanya cukup disebut jumlahnya.
export const PROGRESS_LIST_LIMIT = 6;

// Tahap kasar, bukan jumlah. Angka pasti sengaja tidak keluar dari berkas ini:
// jumlah laporan dan sisa yang dibutuhkan memberi tahu pihak yang ingin
// mengakali indeks berapa laporan palsu lagi yang cukup untuk memunculkan
// sebuah skor. Tahap hanya dua supaya selisihnya tetap kabur.
export type ProgressStage = "baru-mulai" | "hampir-cukup";

export const STAGE_LABEL: Record<ProgressStage, string> = {
  "baru-mulai": "Baru mulai",
  "hampir-cukup": "Hampir cukup",
};

const STAGE_RANK: Record<ProgressStage, number> = {
  "baru-mulai": 0,
  "hampir-cukup": 1,
};

// Separuh batas minimum atau lebih berarti hampir cukup.
export function progressStage(reportCount: number): ProgressStage {
  return reportCount * 2 >= MIN_REPORTS_FOR_STATS
    ? "hampir-cukup"
    : "baru-mulai";
}

// Sengaja tanpa jumlah laporan: tipe ini yang sampai ke tampilan, jadi
// tampilan tidak bisa menampilkan angka walau ingin.
export type GroupProgress = {
  officeId: string;
  officeName: string;
  serviceSlug: string;
  serviceName: string;
  feeVariant: string;
  stage: ProgressStage;
};

export type ProgressSummary = {
  items: GroupProgress[];
  // Seluruh kelompok yang sedang menuju indeks, termasuk yang tidak tampil.
  totalGroups: number;
};

type BuildInput = {
  rows: readonly ProgressRow[];
  officeNames: Readonly<Record<string, string>>;
  serviceNames: Readonly<Record<string, string>>;
  limit?: number;
};

// Memilih kelompok yang sudah mulai terisi. Kantor nonaktif atau layanan yang
// tidak dikenal dilewati, sama seperti pada buildOfficeStats. Batas minimum
// disaring lagi di sini (selain di query) supaya hasilnya benar walau sumber
// datanya berubah. Urutan memakai tahap lalu nama, bukan jumlah, supaya urutan
// tidak membocorkan angka yang disembunyikan.
export function buildProgress({
  rows,
  officeNames,
  serviceNames,
  limit = PROGRESS_LIST_LIMIT,
}: BuildInput): ProgressSummary {
  const groups = rows
    .filter(
      (row) =>
        row.report_count > 0 &&
        row.report_count < MIN_REPORTS_FOR_STATS &&
        row.office_id in officeNames &&
        row.service_slug in serviceNames,
    )
    .map(
      (row): GroupProgress => ({
        officeId: row.office_id,
        officeName: officeNames[row.office_id] ?? row.office_id,
        serviceSlug: row.service_slug,
        serviceName: serviceNames[row.service_slug] ?? row.service_slug,
        feeVariant: row.fee_variant,
        stage: progressStage(row.report_count),
      }),
    )
    .sort(
      (a, b) =>
        STAGE_RANK[b.stage] - STAGE_RANK[a.stage] ||
        a.officeName.localeCompare(b.officeName, "id") ||
        a.serviceName.localeCompare(b.serviceName, "id") ||
        a.feeVariant.localeCompare(b.feeVariant, "id"),
    );

  return {
    items: groups.slice(0, Math.max(0, limit)),
    totalGroups: groups.length,
  };
}
