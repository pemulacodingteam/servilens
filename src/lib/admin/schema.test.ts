import { describe, expect, it } from "vitest";
import {
  LoginInputSchema,
  ModerationInputSchema,
  OfficeToggleInputSchema,
  parseListParams,
} from "./schema";

describe("parseListParams", () => {
  it("memakai bawaan bila kosong", () => {
    expect(parseListParams({})).toEqual({ status: "semua", page: 1 });
  });

  it("menerima status dan halaman yang sah", () => {
    expect(parseListParams({ status: "rejected", halaman: "3" })).toEqual({
      status: "rejected",
      page: 3,
    });
  });

  it("menerima saringan laporan yang ditahan", () => {
    expect(parseListParams({ status: "pending" }).status).toBe("pending");
  });

  it("menolak status dan halaman yang aneh", () => {
    expect(parseListParams({ status: "drop table", halaman: "-2" })).toEqual({
      status: "semua",
      page: 1,
    });
    expect(parseListParams({ halaman: "1.5" }).page).toBe(1);
    expect(parseListParams({ halaman: "abc" }).page).toBe(1);
    expect(parseListParams({ halaman: "99999999" }).page).toBe(1);
  });

  it("memakai nilai pertama bila parameter berulang", () => {
    expect(parseListParams({ status: ["approved", "rejected"] }).status).toBe(
      "approved",
    );
  });
});

describe("ModerationInputSchema", () => {
  const id = "3f2b8c1e-1c2d-4e5f-8a9b-0c1d2e3f4a5b";

  it("menerima id dan status yang sah", () => {
    expect(
      ModerationInputSchema.safeParse({ reportId: id, status: "rejected" })
        .success,
    ).toBe(true);
  });

  it("tidak mengizinkan admin menetapkan status ditahan", () => {
    expect(
      ModerationInputSchema.safeParse({ reportId: id, status: "pending" })
        .success,
    ).toBe(false);
  });

  it("menolak id bukan uuid dan status di luar daftar", () => {
    expect(
      ModerationInputSchema.safeParse({ reportId: "1", status: "rejected" })
        .success,
    ).toBe(false);
    expect(
      ModerationInputSchema.safeParse({ reportId: id, status: "deleted" })
        .success,
    ).toBe(false);
  });
});

describe("OfficeToggleInputSchema", () => {
  const id = "3f2b8c1e-1c2d-4e5f-8a9b-0c1d2e3f4a5b";

  it("mengubah teks menjadi boolean", () => {
    const parsed = OfficeToggleInputSchema.parse({
      officeId: id,
      active: "false",
    });
    expect(parsed.active).toBe(false);
  });

  it("menolak nilai lain", () => {
    expect(
      OfficeToggleInputSchema.safeParse({ officeId: id, active: "1" }).success,
    ).toBe(false);
  });
});

describe("LoginInputSchema", () => {
  it("menolak email tidak valid dan kata sandi kosong", () => {
    expect(
      LoginInputSchema.safeParse({ email: "bukan-email", password: "x" })
        .success,
    ).toBe(false);
    expect(
      LoginInputSchema.safeParse({ email: "a@contoh.id", password: "" })
        .success,
    ).toBe(false);
  });
});
