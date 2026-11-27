import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";

// Tingkat data menunjukkan seberapa kuat sebuah angka bersandar pada jumlah
// laporannya. Ini bukan penilaian benar atau salah: makin banyak laporan,
// makin kecil pengaruh satu laporan yang keliru. Batas atas "awal" dan "cukup"
// adalah keputusan editorial.
export type ConfidenceLevel = "awal" | "cukup" | "kuat";

export const CONFIDENCE_ENOUGH_MIN = 10;
export const CONFIDENCE_STRONG_MIN = 25;

export const CONFIDENCE_LEVELS: readonly ConfidenceLevel[] = [
  "awal",
  "cukup",
  "kuat",
];

export const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  awal: "Data awal",
  cukup: "Data cukup",
  kuat: "Data kuat",
};

export const CONFIDENCE_RANGE: Record<ConfidenceLevel, string> = {
  awal: `${MIN_REPORTS_FOR_STATS} sampai ${CONFIDENCE_ENOUGH_MIN - 1} laporan`,
  cukup: `${CONFIDENCE_ENOUGH_MIN} sampai ${CONFIDENCE_STRONG_MIN - 1} laporan`,
  kuat: `${CONFIDENCE_STRONG_MIN} laporan atau lebih`,
};

export const CONFIDENCE_HINT: Record<ConfidenceLevel, string> = {
  awal: `${CONFIDENCE_RANGE.awal}: baru indikasi awal, jangan dijadikan kesimpulan.`,
  cukup: `${CONFIDENCE_RANGE.cukup}: cukup untuk melihat pola.`,
  kuat: `${CONFIDENCE_RANGE.kuat}: pola sudah cukup kuat.`,
};

// Null bila laporannya belum mencapai batas minimum tampil.
export function confidenceLevel(reportCount: number): ConfidenceLevel | null {
  if (reportCount < MIN_REPORTS_FOR_STATS) return null;
  if (reportCount < CONFIDENCE_ENOUGH_MIN) return "awal";
  if (reportCount < CONFIDENCE_STRONG_MIN) return "cukup";
  return "kuat";
}
