import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { StatRowSchema, type StatRow } from "./schema";

export async function fetchStatRows(
  client: SupabaseClient,
): Promise<StatRow[]> {
  const { data, error } = await client.from("office_service_stats").select("*");
  if (error) throw new Error(`Gagal memuat statistik (${error.code ?? "?"})`);
  return z.array(StatRowSchema).parse(data);
}

export async function fetchOfficeNames(
  client: SupabaseClient,
): Promise<Record<string, string>> {
  const { data, error } = await client
    .from("offices")
    .select("id, name")
    .eq("is_active", true);
  if (error) throw new Error(`Gagal memuat kantor (${error.code ?? "?"})`);

  const rows = z
    .array(z.object({ id: z.uuid(), name: z.string() }))
    .parse(data);
  return Object.fromEntries(rows.map((row) => [row.id, row.name]));
}

// Hanya total keseluruhan, tidak per kelompok, supaya jumlah kecil di satu
// kantor tidak terbuka sebelum mencapai batas minimum.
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
