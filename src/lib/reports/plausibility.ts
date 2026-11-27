import {
  DURATION_LONG_MINUTES,
  PAID_HIGH_MARGIN_IDR,
  PAID_HIGH_MULTIPLIER,
} from "./constants";

// Alasan sebuah laporan ditahan. Daftar ini harus sama dengan batasan
// reports_flag_reasons_check di migrasi (dijaga oleh tes).
export const FLAG_REASONS = ["paid_high", "duration_long", "burst"] as const;
export type FlagReason = (typeof FLAG_REASONS)[number];

export const FLAG_LABEL: Record<FlagReason, string> = {
  paid_high: "Biaya jauh di atas tarif resmi",
  duration_long: "Proses sangat lama",
  burst: "Lonjakan laporan",
};

export function isFlagReason(value: string): value is FlagReason {
  return (FLAG_REASONS as readonly string[]).includes(value);
}

type Plausibility = { paidAmountIdr: number; durationMinutes: number };

// Pemeriksaan murni di server. Hasil kosong berarti angka tampak wajar.
// Batas biaya: lebih dari 4 kali tarif resmi dan lebih dari tarif ditambah
// Rp300.000 (layanan gratis tetap punya batas Rp300.000).
export function assessPlausibility(
  input: Plausibility,
  officialFeeIdr: number,
): FlagReason[] {
  const reasons: FlagReason[] = [];
  const paidCeiling = Math.max(
    officialFeeIdr * PAID_HIGH_MULTIPLIER,
    officialFeeIdr + PAID_HIGH_MARGIN_IDR,
  );
  if (input.paidAmountIdr > paidCeiling) reasons.push("paid_high");
  if (input.durationMinutes > DURATION_LONG_MINUTES) {
    reasons.push("duration_long");
  }
  return reasons;
}
