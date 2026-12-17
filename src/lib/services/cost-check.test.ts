import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import { MAX_PAID_IDR } from "@/lib/reports/constants";
import { checkCost } from "./cost-check";

describe("checkCost", () => {
  it("menganggap isian kosong atau spasi sebagai belum diisi", () => {
    expect(checkCost("", 80000)).toEqual({ kind: "empty" });
    expect(checkCost("   ", 80000)).toEqual({ kind: "empty" });
  });

  it("menolak isian yang bukan angka rupiah utuh", () => {
    for (const raw of ["abc", "80,000", "-5000", "8e4", "Rp"]) {
      expect(checkCost(raw, 80000), raw).toEqual({
        kind: "invalid",
        reason: "format",
      });
    }
  });

  it("menolak angka di atas batas laporan", () => {
    expect(checkCost(String(MAX_PAID_IDR + 1), 80000)).toEqual({
      kind: "invalid",
      reason: "too-large",
    });
    expect(checkCost(String(MAX_PAID_IDR), 80000).kind).toBe("above");
  });

  it("menerima format yang sama dengan form laporan", () => {
    for (const raw of ["80000", "80.000", "Rp 80.000", "rp. 80.000"]) {
      expect(checkCost(raw, 80000), raw).toEqual({
        kind: "within",
        paidIdr: 80000,
        officialIdr: 80000,
      });
    }
  });

  it("menganggap biaya sama dengan atau di bawah tarif resmi sebagai sesuai", () => {
    expect(checkCost("80000", 80000).kind).toBe("within");
    expect(checkCost("0", 80000).kind).toBe("within");
    expect(checkCost("79999", 80000).kind).toBe("within");
  });

  it("menghitung selisih bila biaya di atas tarif resmi", () => {
    expect(checkCost("150000", 80000)).toEqual({
      kind: "above",
      paidIdr: 150000,
      officialIdr: 80000,
      excessIdr: 70000,
    });
    expect(checkCost("80001", 80000)).toMatchObject({ excessIdr: 1 });
  });

  it("memperlakukan layanan gratis dengan benar", () => {
    expect(checkCost("0", 0).kind).toBe("within");
    expect(checkCost("5000", 0)).toMatchObject({
      kind: "above",
      excessIdr: 5000,
    });
  });
});

describe("checkCost terhadap data layanan", () => {
  it("setiap tarif resmi sesuai dengan dirinya sendiri dan lebih tinggi bila ditambah", () => {
    for (const service of SERVICES) {
      for (const fee of service.fees) {
        const label = `${service.slug} ${fee.label}`;
        expect(
          checkCost(String(fee.amountIdr), fee.amountIdr).kind,
          label,
        ).toBe("within");
        expect(
          checkCost(String(fee.amountIdr + 1000), fee.amountIdr).kind,
          label,
        ).toBe("above");
      }
    }
  });
});
