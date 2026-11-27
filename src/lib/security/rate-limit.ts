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
// x-forwarded-for hanya cadangan untuk pengembangan lokal: di produksi header
// itu bisa dipalsukan klien, jadi diabaikan dan pengirim tanpa header
// Cloudflare berbagi satu kuota.
export function readClientIp(headers: HeaderReader, nodeEnv?: string): string {
  const direct = headers.get("cf-connecting-ip")?.trim();
  if (direct && isPlausibleIp(direct)) return direct;
  if (nodeEnv === "production") return UNKNOWN_CLIENT;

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

export type RateLimitRule = {
  bucket: string;
  limit: number;
  windowSeconds: number;
};

// Batas per jaringan untuk satu kelompok (kantor, layanan, keperluan) per hari.
// Mencegah satu pihak memakai seluruh jatah laporan sebuah kelompok (batas
// lonjakan di submit_report berlaku untuk semua jaringan sekaligus). Sengaja
// jauh di bawah BURST_DAY_MAX supaya butuh banyak jaringan berbeda untuk
// memenuhinya, tetapi cukup longgar untuk keluarga atau teman satu jaringan
// yang mengurus layanan yang sama.
export const REPORT_GROUP_IP_RULE: RateLimitRule = {
  bucket: "report-group-ip",
  limit: 3,
  windowSeconds: 86400,
};

// Kunci batas per jaringan dan kelompok. Dipisahkan dengan "|" yang tidak
// muncul di slug, id, maupun nama keperluan. Di-hash bergaram sebelum disimpan.
export function reportGroupKeySource(
  clientIp: string,
  group: { officeId: string; serviceSlug: string; feeVariant: string },
): string {
  return [clientIp, group.officeId, group.serviceSlug, group.feeVariant].join(
    "|",
  );
}

// Masuk admin: longgar per jaringan, ketat per akun. Batas akun sengaja tidak
// terlalu kecil supaya orang lain tidak mudah mengunci admin dari luar.
export const LOGIN_IP_RULE: RateLimitRule = {
  bucket: "login-ip",
  limit: 20,
  windowSeconds: 900,
};
export const LOGIN_ACCOUNT_RULE: RateLimitRule = {
  bucket: "login-acct",
  limit: 10,
  windowSeconds: 900,
};

// Gagal tertutup: galat basis data dianggap kuota habis.
export async function consumeRateLimit(
  client: SupabaseClient,
  rule: RateLimitRule,
  keyHash: string,
): Promise<boolean> {
  const { data, error } = await client.rpc("consume_rate_limit", {
    p_bucket: rule.bucket,
    p_key_hash: keyHash,
    p_limit: rule.limit,
    p_window_seconds: rule.windowSeconds,
  });
  if (error) {
    console.error("rate_limit.failed", {
      bucket: rule.bucket,
      code: error.code,
    });
    return false;
  }
  return data === true;
}
