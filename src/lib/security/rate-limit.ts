import type { SupabaseClient } from "@supabase/supabase-js";

// 10 laporan per jam per alamat IP. Longgar karena satu jaringan kampus atau
// kantor bisa dipakai banyak warga sekaligus.
export const REPORT_LIMIT_PER_WINDOW = 10;
export const REPORT_WINDOW_SECONDS = 3600;

const IPV4 = /^(\d{1,3})(\.\d{1,3}){3}$/;
const IPV6 = /^[0-9a-fA-F:.]{2,45}$/;
const UNKNOWN_CLIENT = "tidak-diketahui";

type HeaderReader = { get(name: string): string | null };

// Cloudflare mengisi cf-connecting-ip dan menimpa nilai kiriman klien.
// x-forwarded-for hanya cadangan untuk pengembangan lokal.
export function readClientIp(headers: HeaderReader): string {
  const direct = headers.get("cf-connecting-ip")?.trim();
  if (direct && isPlausibleIp(direct)) return direct;

  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded && isPlausibleIp(forwarded)) return forwarded;

  return UNKNOWN_CLIENT;
}

function isPlausibleIp(value: string): boolean {
  return IPV4.test(value) || (value.includes(":") && IPV6.test(value));
}

// Hash bergaram supaya basis data tidak pernah menyimpan IP asli.
export async function hashClient(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Di produksi garam wajib ada. Di luar produksi dipakai garam tetap agar
// pengembangan lokal tidak perlu pengaturan tambahan.
export function resolveSalt(
  configured: string | undefined,
  nodeEnv: string | undefined,
): string | null {
  if (configured !== undefined) return configured;
  return nodeEnv === "production" ? null : "garam-hanya-untuk-pengembangan";
}

// Gagal tertutup: galat basis data dianggap kuota habis.
export async function consumeReportQuota(
  client: SupabaseClient,
  ipHash: string,
): Promise<boolean> {
  const { data, error } = await client.rpc("consume_report_quota", {
    p_ip_hash: ipHash,
    p_limit: REPORT_LIMIT_PER_WINDOW,
    p_window_seconds: REPORT_WINDOW_SECONDS,
  });
  if (error) {
    console.error("report.quota_failed", { code: error.code });
    return false;
  }
  return data === true;
}
