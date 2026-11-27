import { describe, expect, it } from "vitest";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import {
  CONFIDENCE_ENOUGH_MIN,
  CONFIDENCE_HINT,
  CONFIDENCE_LABEL,
  CONFIDENCE_LEVELS,
  CONFIDENCE_RANGE,
  CONFIDENCE_STRONG_MIN,
  confidenceLevel,
} from "./confidence";

describe("confidenceLevel", () => {
  it("tidak ada tingkat di bawah batas minimum tampil", () => {
    expect(confidenceLevel(0)).toBeNull();
    expect(confidenceLevel(MIN_REPORTS_FOR_STATS - 1)).toBeNull();
  });

  it("memberi tingkat awal, cukup, dan kuat tepat di batasnya", () => {
    expect(confidenceLevel(MIN_REPORTS_FOR_STATS)).toBe("awal");
    expect(confidenceLevel(CONFIDENCE_ENOUGH_MIN - 1)).toBe("awal");
    expect(confidenceLevel(CONFIDENCE_ENOUGH_MIN)).toBe("cukup");
    expect(confidenceLevel(CONFIDENCE_STRONG_MIN - 1)).toBe("cukup");
    expect(confidenceLevel(CONFIDENCE_STRONG_MIN)).toBe("kuat");
    expect(confidenceLevel(5000)).toBe("kuat");
  });

  it("batas minimum tampil selalu lebih rendah dari batas tingkat cukup", () => {
    expect(MIN_REPORTS_FOR_STATS).toBeLessThan(CONFIDENCE_ENOUGH_MIN);
    expect(CONFIDENCE_ENOUGH_MIN).toBeLessThan(CONFIDENCE_STRONG_MIN);
  });

  it("setiap tingkat punya label, rentang, dan penjelasan", () => {
    for (const level of CONFIDENCE_LEVELS) {
      expect(CONFIDENCE_LABEL[level]).toBeTruthy();
      expect(CONFIDENCE_RANGE[level]).toContain("laporan");
      expect(CONFIDENCE_HINT[level]).toContain(CONFIDENCE_RANGE[level]);
    }
  });
});
