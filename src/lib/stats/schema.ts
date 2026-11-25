import { z } from "zod";

// Baris dari view office_service_stats. Hanya kelompok dengan laporan yang
// cukup yang pernah sampai ke sini.
export const StatRowSchema = z.object({
  office_id: z.uuid(),
  service_slug: z.string(),
  fee_variant: z.string(),
  official_fee_idr: z.number().int().nonnegative(),
  report_count: z.number().int().positive(),
  over_official_count: z.number().int().nonnegative(),
  median_paid_idr: z.number().int().nonnegative(),
  median_duration_minutes: z.number().int().positive(),
  last_report_at: z.string(),
});

export type StatRow = z.infer<typeof StatRowSchema>;
