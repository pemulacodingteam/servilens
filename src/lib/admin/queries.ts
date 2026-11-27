import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { PAGE_SIZE, type ListParams } from "./schema";

const ReportRowSchema = z.object({
  id: z.uuid(),
  office_id: z.uuid(),
  service_slug: z.string(),
  fee_variant: z.string(),
  paid_amount_idr: z.number().int(),
  official_fee_idr: z.number().int().nullable(),
  duration_minutes: z.number().int(),
  experienced_on: z.string(),
  status: z.enum(["approved", "rejected", "pending"]),
  flag_reasons: z.array(z.string()),
  created_at: z.string(),
});

export type AdminReportRow = z.infer<typeof ReportRowSchema>;

const OfficeRowSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  city: z.string(),
  is_active: z.boolean(),
  office_services: z.array(z.object({ service_slug: z.string() })),
});

export type AdminOfficeRow = z.infer<typeof OfficeRowSchema>;

const AuditRowSchema = z.object({
  id: z.number().int(),
  admin_id: z.uuid().nullable(),
  action: z.enum([
    "report.reject",
    "report.restore",
    "office.activate",
    "office.deactivate",
  ]),
  target_id: z.uuid(),
  created_at: z.string(),
});

export type AdminAuditRow = z.infer<typeof AuditRowSchema>;

export type ModerationSummary = {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  last24h: number;
};

function fail(what: string, code: string | undefined): never {
  throw new Error(`Gagal memuat ${what} (${code ?? "?"})`);
}

async function countReports(
  client: SupabaseClient,
  filter: (query: ReturnType<typeof base>) => ReturnType<typeof base>,
): Promise<number> {
  const { count, error } = await filter(base(client));
  if (error) fail("jumlah laporan", error.code);
  return count ?? 0;
}

function base(client: SupabaseClient) {
  return client.from("reports").select("id", { count: "exact", head: true });
}

// Jumlah laporan yang menunggu pemeriksaan, untuk penanda di navigasi admin.
export async function fetchPendingCount(
  client: SupabaseClient,
): Promise<number> {
  return countReports(client, (query) => query.eq("status", "pending"));
}

export async function fetchModerationSummary(
  client: SupabaseClient,
): Promise<ModerationSummary> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [total, approved, pending, rejected, last24h] = await Promise.all([
    countReports(client, (query) => query),
    countReports(client, (query) => query.eq("status", "approved")),
    countReports(client, (query) => query.eq("status", "pending")),
    countReports(client, (query) => query.eq("status", "rejected")),
    countReports(client, (query) => query.gte("created_at", since)),
  ]);
  return { total, approved, pending, rejected, last24h };
}

export type ReportPage = {
  rows: AdminReportRow[];
  total: number;
  officeNames: Record<string, string>;
};

export async function fetchReportPage(
  client: SupabaseClient,
  { status, page }: ListParams,
): Promise<ReportPage> {
  const from = (page - 1) * PAGE_SIZE;
  // Filter dipasang sebelum order dan range, karena setelahnya tipe pembangun
  // kueri tidak lagi menyediakan filter.
  let filtered = client
    .from("reports")
    .select(
      "id, office_id, service_slug, fee_variant, paid_amount_idr, official_fee_idr, duration_minutes, experienced_on, status, flag_reasons, created_at",
      { count: "exact" },
    );
  if (status !== "semua") filtered = filtered.eq("status", status);
  const query = filtered
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  const [reports, offices] = await Promise.all([
    query,
    fetchOfficeRows(client),
  ]);
  if (reports.error) fail("laporan", reports.error.code);

  return {
    rows: z.array(ReportRowSchema).parse(reports.data),
    total: reports.count ?? 0,
    officeNames: Object.fromEntries(offices.map((row) => [row.id, row.name])),
  };
}

export async function fetchOfficeRows(
  client: SupabaseClient,
): Promise<AdminOfficeRow[]> {
  const { data, error } = await client
    .from("offices")
    .select("id, name, city, is_active, office_services(service_slug)")
    .order("name");
  if (error) fail("kantor", error.code);
  return z.array(OfficeRowSchema).parse(data);
}

export async function fetchAuditLog(
  client: SupabaseClient,
  limit = 100,
): Promise<AdminAuditRow[]> {
  const { data, error } = await client
    .from("admin_audit_log")
    .select("id, admin_id, action, target_id, created_at")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (error) fail("riwayat", error.code);
  return z.array(AuditRowSchema).parse(data);
}
