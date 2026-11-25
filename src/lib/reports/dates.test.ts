import { describe, expect, it } from "vitest";
import { daysBetween, shiftIsoDate, todayInJakarta } from "./dates";

describe("todayInJakarta", () => {
  it("memakai WIB, bukan UTC", () => {
    // 17:30 UTC tanggal 24 sudah 00:30 WIB tanggal 25.
    expect(todayInJakarta(new Date("2026-11-24T17:30:00Z"))).toBe("2026-11-25");
    expect(todayInJakarta(new Date("2026-11-24T16:59:00Z"))).toBe("2026-11-24");
  });
});

describe("shiftIsoDate dan daysBetween", () => {
  it("menggeser dan menghitung selisih hari lintas bulan dan tahun", () => {
    expect(shiftIsoDate("2026-11-24", -365)).toBe("2025-11-24");
    expect(shiftIsoDate("2026-12-31", 1)).toBe("2027-01-01");
    expect(daysBetween("2026-11-01", "2026-11-24")).toBe(23);
    expect(daysBetween("2026-11-24", "2026-11-01")).toBe(-23);
  });
});
