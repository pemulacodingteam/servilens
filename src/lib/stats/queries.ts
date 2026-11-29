import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import {
  OfficeInfoSchema,
  ProgressRowSchema,
  StatRowSchema,
  type OfficeInfo,
  type ProgressRow,
  type StatRow,
} from "./schema";

// Tanpa officeId: semua kantor. Dengan officeId: hanya satu kantor, untuk
// halaman per kantor supaya muatannya kecil.
export async function fetchStatRows(
  client: SupabaseClient,
  officeId?: string,
): Promise<StatRow[]> {
  let query = client.from("office_service_stats").select("*");
  if (officeId !== undefined) query = query.eq("office_id", officeId);
  const { data, error } = await query;
  if (error) throw new Error(`Gagal memuat statistik (${error.code ?? "?"})`);
  return z.array(StatRowSchema).parse(data);
}

export async function fetchOfficeDirectory(
  client: SupabaseClient,
): Promise<OfficeInfo[]> {
  const { data, error } = await client
    .from("offices")
    .select("id, slug, name, city")
    .eq("is_active", true);
  if (error) throw new Error(`Gagal memuat kantor (${error.code ?? "?"})`);
  return z.array(OfficeInfoSchema).parse(data);
}

// Null bila slug tidak ada atau kantornya nonaktif. Kantor nonaktif tidak
// pernah dibuka lewat alamat langsung.
export async function fetchOfficeBySlug(
  client: SupabaseClient,
  slug: string,
): Promise<OfficeInfo | null> {
  const { data, error } = await client
    .from("offices")
    .select("id, slug, name, city")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Gagal memuat kantor (${error.code ?? "?"})`);
  return data === null ? null : OfficeInfoSchema.parse(data);
}

// Total keseluruhan semua laporan disetujui. Jumlah per kelompok yang belum
// mencapai batas minimum tidak pernah ditampilkan sebagai angka: hanya tahap
// kasar lewat fetchProgressRows dan progress.ts.
export async function countApprovedReports(
  client: SupabaseClient,
): Promise<number> {
  const { count, error } = await client
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("status", "approved");
  if (error) throw new Error(`Gagal menghitung laporan (${error.code ?? "?"})`);
  return count ?? 0;
}

// Kelompok yang sudah punya laporan tetapi belum mencapai batas minimum.
// Jumlahnya hanya dipakai server untuk menentukan tahap kasar (progress.ts),
// tidak dikirim ke tampilan. Disaring di basis data supaya muatannya kecil.
// Kelompok yang sudah masuk indeks tidak ikut, karena sudah ada di
// fetchStatRows.
export async function fetchProgressRows(
  client: SupabaseClient,
  officeId?: string,
): Promise<ProgressRow[]> {
  let query = client
    .from("office_service_report_counts")
    .select("*")
    .lt("report_count", MIN_REPORTS_FOR_STATS);
  if (officeId !== undefined) query = query.eq("office_id", officeId);
  const { data, error } = await query;
  if (error) throw new Error(`Gagal memuat progres (${error.code ?? "?"})`);
  return z.array(ProgressRowSchema).parse(data);
}
