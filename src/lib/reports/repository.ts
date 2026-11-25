import type { SupabaseClient } from "@supabase/supabase-js";
import type { ReportInput } from "./schema";

export class ReportInsertError extends Error {
  constructor(readonly code: string | undefined) {
    super(`Gagal menyimpan laporan (${code ?? "tanpa kode"})`);
  }
}

export function toReportRow(input: ReportInput, officialFeeIdr: number) {
  return {
    office_id: input.officeId,
    service_slug: input.serviceSlug,
    fee_variant: input.feeVariant,
    paid_amount_idr: input.paidAmountIdr,
    official_fee_idr: officialFeeIdr,
    duration_minutes: input.durationMinutes,
    experienced_on: input.experiencedOn,
    submission_key: input.submissionKey,
  };
}

// ON CONFLICT DO NOTHING pada submission_key: kirim ulang dengan kunci yang
// sama dianggap berhasil tanpa membuat laporan kedua.
export async function insertReport(
  client: SupabaseClient,
  input: ReportInput,
  officialFeeIdr: number,
): Promise<void> {
  const { error } = await client
    .from("reports")
    .upsert(toReportRow(input, officialFeeIdr), {
      onConflict: "submission_key",
      ignoreDuplicates: true,
    });
  if (error) throw new ReportInsertError(error.code);
}
