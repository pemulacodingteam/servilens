import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Mengembalikan false bila tidak ada yang berubah (status sudah sama atau
// data tidak ditemukan). Perubahan dan log audit terjadi dalam satu fungsi
// basis data, jadi tidak ada perubahan tanpa jejak.
export async function moderateReport(
  client: SupabaseClient,
  reportId: string,
  status: "approved" | "rejected",
  adminId: string,
): Promise<boolean> {
  const { data, error } = await client.rpc("moderate_report", {
    p_report_id: reportId,
    p_status: status,
    p_admin_id: adminId,
  });
  if (error) throw new Error(`Gagal moderasi (${error.code ?? "?"})`);
  return data === true;
}

export async function setOfficeActive(
  client: SupabaseClient,
  officeId: string,
  active: boolean,
  adminId: string,
): Promise<boolean> {
  const { data, error } = await client.rpc("set_office_active", {
    p_office_id: officeId,
    p_active: active,
    p_admin_id: adminId,
  });
  if (error) throw new Error(`Gagal mengubah kantor (${error.code ?? "?"})`);
  return data === true;
}
