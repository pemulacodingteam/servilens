import { describe, expect, it } from "vitest";
import { BURST_DAY_MAX, BURST_HOUR_MAX } from "./constants";
import { toSubmitArgs } from "./repository";

const input = {
  serviceSlug: "skck",
  officeId: "3f2b8c1e-5d4a-4b7e-9a6c-1d2e3f4a5b6c",
  feeVariant: "Penerbitan SKCK",
  paidAmountIdr: 35000,
  durationMinutes: 90,
  experiencedOn: "2026-11-20",
  submissionKey: "8a1d6f0c-2b3e-4c5d-8e7f-9a0b1c2d3e4f",
};

describe("toSubmitArgs", () => {
  it("memetakan ke argumen fungsi dan menyertakan tarif resmi saat pengiriman", () => {
    const args = toSubmitArgs(input, 30000, []);
    expect(Object.keys(args).sort()).toEqual([
      "p_day_max",
      "p_duration_minutes",
      "p_experienced_on",
      "p_fee_variant",
      "p_flags",
      "p_hour_max",
      "p_office_id",
      "p_official_fee_idr",
      "p_paid_amount_idr",
      "p_service_slug",
      "p_submission_key",
    ]);
    expect(args.p_paid_amount_idr).toBe(35000);
    expect(args.p_official_fee_idr).toBe(30000);
    expect(args.p_flags).toEqual([]);
  });

  it("mengirim batas lonjakan dari konstanta, bukan dari SQL", () => {
    const args = toSubmitArgs(input, 30000, []);
    expect(args.p_hour_max).toBe(BURST_HOUR_MAX);
    expect(args.p_day_max).toBe(BURST_DAY_MAX);
  });

  it("meneruskan alasan penahanan sebagai salinan", () => {
    const flags = ["paid_high"] as const;
    const args = toSubmitArgs(input, 30000, flags);
    expect(args.p_flags).toEqual(["paid_high"]);
    expect(args.p_flags).not.toBe(flags);
  });
});
