import type { SupabaseClient } from "@supabase/supabase-js";
import { BURST_DAY_MAX, BURST_HOUR_MAX } from "./constants";
import type { FlagReason } from "./plausibility";
import type { ReportInput } from "./schema";

export class ReportInsertError extends Error {
  constructor(readonly code: string | undefined) {
    super(`Gagal menyimpan laporan (${code ?? "tanpa kode"})`);
  }
}

// "pending": laporan diterima tetapi ditahan untuk diperiksa admin.
// "duplicate": kunci pengiriman sudah pernah dipakai, tidak ada laporan baru.
export type SubmitOutcome = "approved" | "pending" | "duplicate";

export function toSubmitArgs(
  input: ReportInput,
  officialFeeIdr: number,
  flags: readonly FlagReason[],
) {
  return {
    p_office_id: input.officeId,
    p_service_slug: input.serviceSlug,
    p_fee_variant: input.feeVariant,
    p_paid_amount_idr: input.paidAmountIdr,
    p_official_fee_idr: officialFeeIdr,
    p_duration_minutes: input.durationMinutes,
    p_experienced_on: input.experiencedOn,
    p_submission_key: input.submissionKey,
    p_flags: [...flags],
    p_hour_max: BURST_HOUR_MAX,
    p_day_max: BURST_DAY_MAX,
  };
}

function isOutcome(value: unknown): value is SubmitOutcome {
  return value === "approved" || value === "pending" || value === "duplicate";
}

// Penentuan status dan penyimpanan terjadi dalam satu fungsi basis data
// (submit_report). Kirim ulang dengan kunci yang sama dianggap berhasil tanpa
// membuat laporan kedua.
export async function insertReport(
  client: SupabaseClient,
  input: ReportInput,
  officialFeeIdr: number,
  flags: readonly FlagReason[],
): Promise<SubmitOutcome> {
  const { data, error } = await client.rpc(
    "submit_report",
    toSubmitArgs(input, officialFeeIdr, flags),
  );
  if (error) throw new ReportInsertError(error.code);
  if (!isOutcome(data)) throw new ReportInsertError("hasil_tidak_dikenal");
  return data;
}
