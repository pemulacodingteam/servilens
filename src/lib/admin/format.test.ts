import { describe, expect, it } from "vitest";
import { formatDateTimeJakarta, shortId } from "./format";

describe("formatDateTimeJakarta", () => {
  it("menampilkan waktu dalam WIB", () => {
    const text = formatDateTimeJakarta("2026-11-25T17:30:00Z");
    expect(text).toContain("26");
    expect(text).toMatch(/00[.:]30/);
    expect(text.endsWith("WIB")).toBe(true);
  });

  it("memberi tanda strip untuk cap waktu rusak", () => {
    expect(formatDateTimeJakarta("bukan-tanggal")).toBe("-");
  });
});

describe("shortId", () => {
  it("memotong ke delapan karakter pertama", () => {
    expect(shortId("3f2b8c1e-1c2d-4e5f-8a9b-0c1d2e3f4a5b")).toBe("3f2b8c1e");
  });
});
