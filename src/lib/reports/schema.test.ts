import { describe, expect, it } from "vitest";
import { createReportInputSchema, toFieldErrors } from "./schema";

const TODAY = "2026-11-24";
const valid = {
  serviceSlug: "perpanjangan-sim",
  officeId: "3f2b8c1e-5d4a-4b7e-9a6c-1d2e3f4a5b6c",
  feeVariant: "SIM A",
  paidAmountIdr: 80000,
  durationMinutes: 120,
  experiencedOn: "2026-11-20",
  submissionKey: "8a1d6f0c-2b3e-4c5d-8e7f-9a0b1c2d3e4f",
};
const schema = createReportInputSchema(TODAY);

function failedFields(input: unknown): string[] {
  const result = schema.safeParse(input);
  return result.success ? [] : Object.keys(toFieldErrors(result.error));
}

describe("createReportInputSchema", () => {
  it("menerima laporan yang valid", () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });

  it("menolak jenis biaya yang bukan milik layanan itu", () => {
    expect(failedFields({ ...valid, feeVariant: "Penerbitan SKCK" })).toEqual([
      "feeVariant",
    ]);
  });

  it("menolak layanan yang tidak dikenal", () => {
    expect(failedFields({ ...valid, serviceSlug: "paspor" })).toEqual([
      "serviceSlug",
    ]);
  });

  it("menolak tanggal di masa depan dan yang lebih dari 365 hari lalu", () => {
    expect(failedFields({ ...valid, experiencedOn: "2026-11-25" })).toEqual([
      "experiencedOn",
    ]);
    expect(failedFields({ ...valid, experiencedOn: "2025-11-23" })).toEqual([
      "experiencedOn",
    ]);
    expect(
      schema.safeParse({ ...valid, experiencedOn: "2025-11-24" }).success,
    ).toBe(true);
    expect(schema.safeParse({ ...valid, experiencedOn: TODAY }).success).toBe(
      true,
    );
  });

  it("menolak biaya dan durasi di luar batas, termasuk NaN", () => {
    expect(failedFields({ ...valid, paidAmountIdr: -1 })).toEqual([
      "paidAmountIdr",
    ]);
    expect(failedFields({ ...valid, paidAmountIdr: 10_000_001 })).toEqual([
      "paidAmountIdr",
    ]);
    expect(failedFields({ ...valid, paidAmountIdr: Number.NaN })).toEqual([
      "paidAmountIdr",
    ]);
    expect(failedFields({ ...valid, durationMinutes: 0 })).toEqual([
      "durationMinutes",
    ]);
    expect(failedFields({ ...valid, durationMinutes: 525_601 })).toEqual([
      "durationMinutes",
    ]);
  });

  it("menolak id kantor dan kunci pengiriman yang bukan UUID", () => {
    expect(failedFields({ ...valid, officeId: "abc" })).toEqual(["officeId"]);
    expect(failedFields({ ...valid, submissionKey: "" })).toEqual([
      "submissionKey",
    ]);
  });

  it("mengizinkan biaya nol, karena KK memang gratis", () => {
    const kk = {
      ...valid,
      serviceSlug: "kartu-keluarga",
      feeVariant: "Penerbitan KK",
      paidAmountIdr: 0,
    };
    expect(schema.safeParse(kk).success).toBe(true);
  });
});
