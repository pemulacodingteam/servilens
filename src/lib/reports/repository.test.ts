import { describe, expect, it } from "vitest";
import { toReportRow } from "./repository";

const input = {
  serviceSlug: "skck",
  officeId: "3f2b8c1e-5d4a-4b7e-9a6c-1d2e3f4a5b6c",
  feeVariant: "Penerbitan SKCK",
  paidAmountIdr: 35000,
  durationMinutes: 90,
  experiencedOn: "2026-11-20",
  submissionKey: "8a1d6f0c-2b3e-4c5d-8e7f-9a0b1c2d3e4f",
};

describe("toReportRow", () => {
  it("memetakan ke nama kolom dan menyertakan tarif resmi saat pengiriman", () => {
    const row = toReportRow(input, 30000);
    expect(Object.keys(row).sort()).toEqual([
      "duration_minutes",
      "experienced_on",
      "fee_variant",
      "office_id",
      "official_fee_idr",
      "paid_amount_idr",
      "service_slug",
      "submission_key",
    ]);
    expect(row.paid_amount_idr).toBe(35000);
    expect(row.official_fee_idr).toBe(30000);
  });
});
