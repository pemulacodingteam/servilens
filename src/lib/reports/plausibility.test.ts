import { describe, expect, it } from "vitest";
import {
  assessPlausibility,
  FLAG_LABEL,
  FLAG_REASONS,
  isFlagReason,
} from "./plausibility";

describe("assessPlausibility", () => {
  it("membiarkan angka yang wajar", () => {
    expect(
      assessPlausibility(
        { paidAmountIdr: 80_000, durationMinutes: 90 },
        75_000,
      ),
    ).toEqual([]);
  });

  it("membiarkan biaya di atas tarif resmi yang masih wajar (itu justru datanya)", () => {
    expect(
      assessPlausibility(
        { paidAmountIdr: 150_000, durationMinutes: 60 },
        75_000,
      ),
    ).toEqual([]);
  });

  it("menahan biaya jauh di atas tarif resmi", () => {
    expect(
      assessPlausibility(
        { paidAmountIdr: 400_000, durationMinutes: 60 },
        75_000,
      ),
    ).toEqual(["paid_high"]);
  });

  it("memakai batas tetap untuk layanan gratis", () => {
    expect(
      assessPlausibility({ paidAmountIdr: 300_000, durationMinutes: 60 }, 0),
    ).toEqual([]);
    expect(
      assessPlausibility({ paidAmountIdr: 300_001, durationMinutes: 60 }, 0),
    ).toEqual(["paid_high"]);
  });

  it("tepat di batas tidak ditahan", () => {
    // Batas = maks(4 x 75.000, 75.000 + 300.000) = 375.000.
    expect(
      assessPlausibility(
        { paidAmountIdr: 375_000, durationMinutes: 60 },
        75_000,
      ),
    ).toEqual([]);
    expect(
      assessPlausibility(
        { paidAmountIdr: 375_001, durationMinutes: 60 },
        75_000,
      ),
    ).toEqual(["paid_high"]);
  });

  it("menahan proses lebih dari 30 hari", () => {
    expect(
      assessPlausibility({ paidAmountIdr: 0, durationMinutes: 43_200 }, 0),
    ).toEqual([]);
    expect(
      assessPlausibility({ paidAmountIdr: 0, durationMinutes: 43_201 }, 0),
    ).toEqual(["duration_long"]);
  });

  it("mengumpulkan semua alasan yang berlaku", () => {
    expect(
      assessPlausibility(
        { paidAmountIdr: 9_000_000, durationMinutes: 500_000 },
        30_000,
      ),
    ).toEqual(["paid_high", "duration_long"]);
  });
});

describe("FLAG_REASONS", () => {
  it("setiap alasan punya label dan dikenali", () => {
    for (const reason of FLAG_REASONS) {
      expect(FLAG_LABEL[reason]).toBeTruthy();
      expect(isFlagReason(reason)).toBe(true);
    }
    expect(isFlagReason("lain")).toBe(false);
  });
});
