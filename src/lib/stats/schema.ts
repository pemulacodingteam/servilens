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

// Baris dari view office_service_report_counts: hanya jumlah laporan per
// kelompok, tanpa angka biaya atau durasi. Disaring ke bawah batas minimum di
// server (lihat progress.ts).
export const ProgressRowSchema = z.object({
  office_id: z.uuid(),
  service_slug: z.string(),
  fee_variant: z.string(),
  official_fee_idr: z.number().int().nonnegative(),
  report_count: z.number().int().positive(),
});

export type ProgressRow = z.infer<typeof ProgressRowSchema>;

// Kantor aktif yang boleh ditampilkan. Slug dipakai untuk alamat halaman
// per kantor (/indeks/[slug]) dan sudah dijaga unik oleh basis data.
export const OfficeInfoSchema = z.object({
  id: z.uuid(),
  slug: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
});

export type OfficeInfo = z.infer<typeof OfficeInfoSchema>;
