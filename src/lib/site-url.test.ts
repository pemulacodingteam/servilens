import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PRODUCTION_URL, getSiteUrl } from "./site-url";

afterEach(() => vi.unstubAllEnvs());

describe("getSiteUrl", () => {
  it("memakai NEXT_PUBLIC_SITE_URL tanpa garis miring penutup", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://contoh.id/");
    expect(getSiteUrl()).toBe("https://contoh.id");
  });

  it("produksi tanpa variabel memakai alamat bawaan, bukan localhost", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(getSiteUrl()).toBe(DEFAULT_PRODUCTION_URL);
  });

  it("pengembangan tanpa variabel memakai localhost", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});
