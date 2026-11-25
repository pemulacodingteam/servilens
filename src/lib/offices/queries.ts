import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

export type OfficeOption = { id: string; name: string };

const OfficeSchema = z.object({ id: z.uuid(), name: z.string() });

const RowSchema = z.object({
  service_slug: z.string(),
  // Relasi banyak-ke-satu datang sebagai objek, tapi diterima juga bila
  // berbentuk larik satu elemen.
  offices: z.union([
    OfficeSchema,
    z
      .array(OfficeSchema)
      .min(1)
      .transform((items) => items[0] as OfficeOption),
  ]),
});

export async function listOfficesByService(
  client: SupabaseClient,
): Promise<Record<string, OfficeOption[]>> {
  const { data, error } = await client
    .from("office_services")
    .select("service_slug, offices!inner(id, name, is_active)")
    .eq("offices.is_active", true);
  if (error) throw new Error(`Gagal memuat kantor (${error.code ?? "?"})`);

  const rows = z.array(RowSchema).parse(data);
  const grouped: Record<string, OfficeOption[]> = {};
  for (const row of rows) {
    (grouped[row.service_slug] ??= []).push({
      id: row.offices.id,
      name: row.offices.name,
    });
  }
  for (const offices of Object.values(grouped)) {
    offices.sort((a, b) => a.name.localeCompare(b.name, "id"));
  }
  return grouped;
}
