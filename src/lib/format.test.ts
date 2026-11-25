import { describe, expect, it } from "vitest";
import {
  formatDateId,
  formatDuration,
  formatFee,
  formatFeeRange,
  formatRupiah,
} from "./format";

describe("formatRupiah", () => {
  it("memakai pemisah ribuan titik tanpa desimal", () => {
    expect(formatRupiah(80000)).toMatch(/^Rp\s?80\.000$/);
  });
});

describe("formatFee", () => {
  it("menampilkan Gratis hanya untuk nol", () => {
    expect(formatFee(0)).toBe("Gratis");
    expect(formatFee(30000)).toMatch(/30\.000/);
  });
});

describe("formatFeeRange", () => {
  it("menampilkan satu angka bila semua biaya sama", () => {
    expect(formatFeeRange([30000, 30000])).toMatch(/^Rp\s?30\.000$/);
  });

  it("menampilkan rentang dari terkecil ke terbesar", () => {
    expect(formatFeeRange([80000, 75000])).toMatch(
      /^Rp\s?75\.000 - Rp\s?80\.000$/,
    );
  });

  it("memberi tanda strip untuk daftar kosong", () => {
    expect(formatFeeRange([])).toBe("-");
  });
});

describe("formatDateId", () => {
  it("memformat tanggal ISO dalam bahasa Indonesia tanpa pergeseran zona", () => {
    expect(formatDateId("2026-11-24")).toBe("24 November 2026");
    expect(formatDateId("2027-01-01")).toBe("1 Januari 2027");
  });
});

describe("formatDuration", () => {
  it("memilih satuan yang paling wajar", () => {
    expect(formatDuration(45)).toBe("45 menit");
    expect(formatDuration(90)).toBe("1,5 jam");
    expect(formatDuration(1440)).toBe("1 hari");
    expect(formatDuration(4320)).toBe("3 hari");
  });
});
