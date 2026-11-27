import { describe, expect, it } from "vitest";
import { BURST_DAY_MAX } from "@/lib/reports/constants";
import {
  consumeRateLimit,
  hashClient,
  LOGIN_ACCOUNT_RULE,
  LOGIN_IP_RULE,
  readClientIp,
  REPORT_GROUP_IP_RULE,
  reportGroupKeySource,
  resolveSalt,
} from "./rate-limit";
import type { SupabaseClient } from "@supabase/supabase-js";

function headers(values: Record<string, string>) {
  return { get: (name: string) => values[name.toLowerCase()] ?? null };
}

describe("readClientIp", () => {
  it("mengutamakan cf-connecting-ip", () => {
    expect(
      readClientIp(
        headers({
          "cf-connecting-ip": "203.0.113.7",
          "x-forwarded-for": "198.51.100.1",
        }),
      ),
    ).toBe("203.0.113.7");
  });

  it("memakai alamat pertama x-forwarded-for sebagai cadangan", () => {
    expect(
      readClientIp(headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.2" })),
    ).toBe("198.51.100.1");
  });

  it("menerima IPv6", () => {
    expect(readClientIp(headers({ "cf-connecting-ip": "2001:db8::1" }))).toBe(
      "2001:db8::1",
    );
  });

  it("mengabaikan x-forwarded-for di produksi karena bisa dipalsukan", () => {
    const spoofed = headers({ "x-forwarded-for": "198.51.100.1" });
    expect(readClientIp(spoofed, "production")).toBe("tidak-diketahui");
    expect(
      readClientIp(
        headers({
          "cf-connecting-ip": "203.0.113.7",
          "x-forwarded-for": "198.51.100.1",
        }),
        "production",
      ),
    ).toBe("203.0.113.7");
  });

  it("menolak nilai yang bukan IP dan jatuh ke penanda tidak dikenal", () => {
    expect(readClientIp(headers({ "cf-connecting-ip": "<script>" }))).toBe(
      "tidak-diketahui",
    );
    expect(readClientIp(headers({}))).toBe("tidak-diketahui");
  });
});

describe("hashClient", () => {
  it("menghasilkan 64 karakter heksadesimal yang stabil", async () => {
    const first = await hashClient("203.0.113.7", "garam-uji-1234567");
    const second = await hashClient("203.0.113.7", "garam-uji-1234567");
    expect(first).toMatch(/^[0-9a-f]{64}$/);
    expect(second).toBe(first);
  });

  it("berbeda bila garam atau IP berbeda", async () => {
    const base = await hashClient("203.0.113.7", "garam-uji-1234567");
    expect(await hashClient("203.0.113.8", "garam-uji-1234567")).not.toBe(base);
    expect(await hashClient("203.0.113.7", "garam-lain-1234567")).not.toBe(
      base,
    );
  });
});

describe("resolveSalt", () => {
  it("memakai garam terkonfigurasi", () => {
    expect(resolveSalt("garam-uji-1234567", "production")).toBe(
      "garam-uji-1234567",
    );
  });

  it("menolak produksi tanpa garam", () => {
    expect(resolveSalt(undefined, "production")).toBeNull();
  });

  it("memberi garam pengembangan di luar produksi", () => {
    expect(resolveSalt(undefined, "development")).not.toBeNull();
  });
});

describe("aturan batas masuk admin", () => {
  it("lebih ketat per akun daripada per jaringan", () => {
    expect(LOGIN_ACCOUNT_RULE.limit).toBeLessThan(LOGIN_IP_RULE.limit);
  });

  it("memakai ember yang berbeda dan lolos pola kolom basis data", () => {
    const buckets = [LOGIN_IP_RULE, LOGIN_ACCOUNT_RULE].map(
      (rule) => rule.bucket,
    );
    expect(new Set(buckets).size).toBe(buckets.length);
    for (const bucket of buckets) expect(bucket).toMatch(/^[a-z0-9:_-]{1,40}$/);
  });
});

function fakeClient(
  result: { data: unknown; error: { code?: string } | null },
  calls: unknown[] = [],
) {
  return {
    rpc: (name: string, args: unknown) => {
      calls.push({ name, args });
      return Promise.resolve(result);
    },
  } as unknown as SupabaseClient;
}

describe("batas laporan per jaringan dan kelompok", () => {
  const group = {
    officeId: "3f2b8c1e-5d4a-4b7e-9a6c-1d2e3f4a5b6c",
    serviceSlug: "perpanjangan-sim",
    feeVariant: "SIM A",
  };

  it("memakai ember sendiri yang lolos pola kolom basis data", () => {
    expect(REPORT_GROUP_IP_RULE.bucket).toMatch(/^[a-z0-9:_-]{1,40}$/);
    expect(REPORT_GROUP_IP_RULE.bucket).not.toBe(LOGIN_IP_RULE.bucket);
    expect(REPORT_GROUP_IP_RULE.bucket).not.toBe(LOGIN_ACCOUNT_RULE.bucket);
  });

  it("jauh di bawah batas harian kelompok agar butuh banyak jaringan", () => {
    expect(REPORT_GROUP_IP_RULE.windowSeconds).toBe(86400);
    expect(REPORT_GROUP_IP_RULE.limit * 2).toBeLessThanOrEqual(BURST_DAY_MAX);
  });

  it("kunci berbeda untuk jaringan, kantor, layanan, atau keperluan yang berbeda", () => {
    const base = reportGroupKeySource("203.0.113.7", group);
    expect(reportGroupKeySource("203.0.113.8", group)).not.toBe(base);
    expect(
      reportGroupKeySource("203.0.113.7", { ...group, feeVariant: "SIM C" }),
    ).not.toBe(base);
    expect(
      reportGroupKeySource("203.0.113.7", { ...group, serviceSlug: "skck" }),
    ).not.toBe(base);
    expect(
      reportGroupKeySource("203.0.113.7", {
        ...group,
        officeId: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
      }),
    ).not.toBe(base);
  });

  it("kunci sama untuk masukan yang sama, dan tidak memuat sisipan yang membingungkan", () => {
    const first = reportGroupKeySource("203.0.113.7", group);
    expect(reportGroupKeySource("203.0.113.7", group)).toBe(first);
    expect(first.split("|")).toHaveLength(4);
  });
});

describe("consumeRateLimit", () => {
  const hash = "a".repeat(64);

  it("meneruskan ember, batas, dan jendela ke fungsi basis data", async () => {
    const calls: unknown[] = [];
    const allowed = await consumeRateLimit(
      fakeClient({ data: true, error: null }, calls),
      LOGIN_ACCOUNT_RULE,
      hash,
    );
    expect(allowed).toBe(true);
    expect(calls).toEqual([
      {
        name: "consume_rate_limit",
        args: {
          p_bucket: LOGIN_ACCOUNT_RULE.bucket,
          p_key_hash: hash,
          p_limit: LOGIN_ACCOUNT_RULE.limit,
          p_window_seconds: LOGIN_ACCOUNT_RULE.windowSeconds,
        },
      },
    ]);
  });

  it("menolak bila kuota habis", async () => {
    const client = fakeClient({ data: false, error: null });
    expect(await consumeRateLimit(client, LOGIN_IP_RULE, hash)).toBe(false);
  });

  it("gagal tertutup bila basis data galat", async () => {
    const client = fakeClient({ data: true, error: { code: "XX000" } });
    expect(await consumeRateLimit(client, LOGIN_IP_RULE, hash)).toBe(false);
  });
});
