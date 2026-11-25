import { describe, expect, it } from "vitest";
import { parseAuthEnv, parseServerEnv } from "./env-parse";

const valid = {
  NEXT_PUBLIC_SUPABASE_URL: "https://abcdefgh.supabase.co",
  SUPABASE_SECRET_KEY: "rahasia-dummy-untuk-tes",
};

describe("parseServerEnv", () => {
  it("menerima konfigurasi minimal tanpa kunci Turnstile", () => {
    const env = parseServerEnv(valid);
    expect(env.TURNSTILE_SECRET_KEY).toBeUndefined();
  });

  it("menganggap string kosong sebagai tidak diisi", () => {
    const env = parseServerEnv({ ...valid, TURNSTILE_SECRET_KEY: "  " });
    expect(env.TURNSTILE_SECRET_KEY).toBeUndefined();
  });

  it("menerima localhost untuk pengembangan lokal", () => {
    expect(() =>
      parseServerEnv({
        ...valid,
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
      }),
    ).not.toThrow();
  });

  it("menolak http ke host lain", () => {
    expect(() =>
      parseServerEnv({
        ...valid,
        NEXT_PUBLIC_SUPABASE_URL: "http://contoh.supabase.co",
      }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("menyebut nama variabel yang hilang tanpa membocorkan nilai", () => {
    let message = "";
    try {
      parseServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: valid.NEXT_PUBLIC_SUPABASE_URL,
      });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain("SUPABASE_SECRET_KEY");
    expect(message).not.toContain("supabase.co");
  });
});

describe("RATE_LIMIT_SALT", () => {
  it("opsional dan kosong dianggap tidak diisi", () => {
    expect(parseServerEnv(valid).RATE_LIMIT_SALT).toBeUndefined();
    expect(
      parseServerEnv({ ...valid, RATE_LIMIT_SALT: " " }).RATE_LIMIT_SALT,
    ).toBeUndefined();
  });

  it("menolak garam yang terlalu pendek", () => {
    expect(() =>
      parseServerEnv({ ...valid, RATE_LIMIT_SALT: "pendek" }),
    ).toThrow(/RATE_LIMIT_SALT/);
  });
});

describe("parseAuthEnv", () => {
  const auth = {
    NEXT_PUBLIC_SUPABASE_URL: "https://abcdefgh.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "kunci-publik-dummy",
  };

  it("menerima konfigurasi lengkap", () => {
    expect(parseAuthEnv(auth).NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).toBe(
      "kunci-publik-dummy",
    );
  });

  it("menyebut nama variabel yang hilang tanpa membocorkan nilai", () => {
    let message = "";
    try {
      parseAuthEnv({ NEXT_PUBLIC_SUPABASE_URL: auth.NEXT_PUBLIC_SUPABASE_URL });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    expect(message).not.toContain("supabase.co");
  });
});
