import { describe, expect, it } from "vitest";
import { formDataToReportInput, parseRupiah, toMinutes } from "./form-data";

describe("parseRupiah", () => {
  it("menerima angka polos, titik ribuan, dan awalan Rp", () => {
    expect(parseRupiah("80000")).toBe(80000);
    expect(parseRupiah("80.000")).toBe(80000);
    expect(parseRupiah("Rp 80.000")).toBe(80000);
    expect(parseRupiah("0")).toBe(0);
  });

  it("menolak koma, huruf, negatif, dan kosong", () => {
    for (const raw of ["80,000", "80rb", "-5", "", "  ", "1e5", "12.5.5x"]) {
      expect(parseRupiah(raw)).toBeNaN();
    }
  });
});

describe("toMinutes", () => {
  it("mengonversi menit, jam, dan hari", () => {
    expect(toMinutes("45", "menit")).toBe(45);
    expect(toMinutes("2", "jam")).toBe(120);
    expect(toMinutes("3", "hari")).toBe(4320);
  });

  it("menolak satuan tak dikenal, angka tak valid, dan nama prototipe", () => {
    expect(toMinutes("2", "minggu")).toBeNaN();
    expect(toMinutes("2", "toString")).toBeNaN();
    expect(toMinutes("", "jam")).toBeNaN();
    expect(toMinutes("1.5", "jam")).toBeNaN();
  });
});

describe("formDataToReportInput", () => {
  it("memetakan isian form dan mengabaikan nilai bukan string", () => {
    const formData = new FormData();
    formData.set("serviceSlug", "skck");
    formData.set("paidAmount", "30.000");
    formData.set("durationValue", "2");
    formData.set("durationUnit", "jam");
    formData.set("officeId", new File(["x"], "x.txt"));
    const input = formDataToReportInput(formData);
    expect(input.serviceSlug).toBe("skck");
    expect(input.paidAmountIdr).toBe(30000);
    expect(input.durationMinutes).toBe(120);
    expect(input.officeId).toBe("");
  });
});
