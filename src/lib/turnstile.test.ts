import { describe, expect, it } from "vitest";
import { checkHuman, verifyTurnstileToken } from "./turnstile";

function fakeFetch(body: unknown, status = 200): typeof fetch {
  return async () => new Response(JSON.stringify(body), { status });
}

const failingFetch: typeof fetch = async () => {
  throw new Error("jaringan putus");
};

describe("verifyTurnstileToken", () => {
  it("lolos hanya bila success bernilai true", async () => {
    expect(
      await verifyTurnstileToken("t", "s", fakeFetch({ success: true })),
    ).toBe(true);
    expect(
      await verifyTurnstileToken("t", "s", fakeFetch({ success: false })),
    ).toBe(false);
    expect(
      await verifyTurnstileToken("t", "s", fakeFetch({ success: "true" })),
    ).toBe(false);
    expect(await verifyTurnstileToken("t", "s", fakeFetch(null))).toBe(false);
  });

  it("menolak token kosong atau terlalu panjang tanpa memanggil jaringan", async () => {
    expect(await verifyTurnstileToken("", "s", failingFetch)).toBe(false);
    expect(
      await verifyTurnstileToken("x".repeat(2049), "s", failingFetch),
    ).toBe(false);
  });

  it("gagal tertutup saat jaringan galat atau status bukan 2xx", async () => {
    expect(await verifyTurnstileToken("t", "s", failingFetch)).toBe(false);
    expect(
      await verifyTurnstileToken("t", "s", fakeFetch({ success: true }, 500)),
    ).toBe(false);
  });
});

describe("checkHuman", () => {
  it("tanpa kunci rahasia: lolos di pengembangan, ditolak di produksi", async () => {
    expect(
      await checkHuman({
        token: "",
        secret: undefined,
        nodeEnv: "development",
      }),
    ).toBe(true);
    expect(
      await checkHuman({
        token: "t",
        secret: undefined,
        nodeEnv: "production",
      }),
    ).toBe(false);
  });

  it("dengan kunci rahasia: memakai hasil verifikasi", async () => {
    const ok = fakeFetch({ success: true });
    expect(
      await checkHuman({
        token: "t",
        secret: "s",
        nodeEnv: "production",
        fetcher: ok,
      }),
    ).toBe(true);
    expect(
      await checkHuman({
        token: "",
        secret: "s",
        nodeEnv: "development",
        fetcher: ok,
      }),
    ).toBe(false);
  });
});
