import { describe, expect, it } from "vitest";
import { hashClient, readClientIp, resolveSalt } from "./rate-limit";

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
    expect(await hashClient("203.0.113.7", "garam-lain-1234567")).not.toBe(base);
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
