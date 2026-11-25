import { describe, expect, it } from "vitest";
import {
  buildOfficeStats,
  clarityBand,
  clarityScore,
  countByBand,
  summarizeOffices,
} from "./clarity";
import type { StatRow } from "./schema";

const OFFICE_A = "3f2b8c1e-5d4a-4b7e-9a6c-1d2e3f4a5b6c";
const OFFICE_B = "8a1d6f0c-2b3e-4c5d-8e7f-9a0b1c2d3e4f";

function row(overrides: Partial<StatRow>): StatRow {
  return {
    office_id: OFFICE_A,
    service_slug: "skck",
    fee_variant: "Penerbitan SKCK",
    official_fee_idr: 30000,
    report_count: 10,
    over_official_count: 0,
    median_paid_idr: 30000,
    median_duration_minutes: 60,
    last_report_at: "2026-11-24T00:00:00Z",
    ...overrides,
  };
}

describe("clarityScore", () => {
  it("menghitung persen laporan yang tidak melebihi tarif resmi", () => {
    expect(clarityScore(10, 10)).toBe(100);
    expect(clarityScore(7, 10)).toBe(70);
    expect(clarityScore(1, 3)).toBe(33);
    expect(clarityScore(0, 5)).toBe(0);
  });

  it("mengembalikan null bila tidak ada laporan", () => {
    expect(clarityScore(0, 0)).toBeNull();
  });
});

describe("clarityBand", () => {
  it("memetakan batas pita dengan tepat", () => {
    expect(clarityBand(100)).toBe("jernih");
    expect(clarityBand(90)).toBe("jernih");
    expect(clarityBand(89)).toBe("agak-keruh");
    expect(clarityBand(70)).toBe("agak-keruh");
    expect(clarityBand(69)).toBe("keruh");
    expect(clarityBand(0)).toBe("keruh");
  });
});

describe("buildOfficeStats", () => {
  const officeNames = { [OFFICE_A]: "Kantor A", [OFFICE_B]: "Kantor B" };
  const serviceNames = { skck: "SKCK", "perpanjangan-sim": "Perpanjangan SIM" };

  it("menggabungkan kelompok per kantor dengan bobot jumlah laporan", () => {
    const [office] = buildOfficeStats({
      rows: [
        row({ report_count: 10, over_official_count: 0 }),
        row({
          service_slug: "perpanjangan-sim",
          fee_variant: "SIM A",
          official_fee_idr: 80000,
          report_count: 10,
          over_official_count: 10,
        }),
      ],
      officeNames,
      serviceNames,
    });
    expect(office?.reportCount).toBe(20);
    expect(office?.score).toBe(50);
    expect(office?.band).toBe("keruh");
    expect(office?.groups.map((group) => group.serviceName)).toEqual([
      "Perpanjangan SIM",
      "SKCK",
    ]);
  });

  it("mengurutkan kantor dari skor tertinggi dan melewati kantor tak dikenal", () => {
    const offices = buildOfficeStats({
      rows: [
        row({ office_id: OFFICE_A, over_official_count: 5 }),
        row({ office_id: OFFICE_B, over_official_count: 0 }),
        row({ office_id: "bbbbbbbb-5d4a-4b7e-9a6c-1d2e3f4a5b6c" }),
      ],
      officeNames,
      serviceNames,
    });
    expect(offices.map((office) => office.officeName)).toEqual([
      "Kantor B",
      "Kantor A",
    ]);
  });

  it("aman untuk data kosong", () => {
    expect(buildOfficeStats({ rows: [], officeNames, serviceNames })).toEqual([]);
  });
});

describe("summarizeOffices", () => {
  const officeNames = { [OFFICE_A]: "Kantor A", [OFFICE_B]: "Kantor B" };
  const serviceNames = { skck: "SKCK" };

  it("menggabungkan semua kantor dengan bobot jumlah laporan", () => {
    const offices = buildOfficeStats({
      rows: [
        row({ office_id: OFFICE_A, report_count: 10, over_official_count: 0 }),
        row({ office_id: OFFICE_B, report_count: 10, over_official_count: 5 }),
      ],
      officeNames,
      serviceNames,
    });
    expect(summarizeOffices(offices)).toEqual({
      score: 75,
      band: "agak-keruh",
      reportCount: 20,
      compliantCount: 15,
      overCount: 5,
    });
  });

  it("mengembalikan null bila tidak ada kantor", () => {
    expect(summarizeOffices([])).toBeNull();
  });
});

describe("countByBand", () => {
  const officeNames = { [OFFICE_A]: "Kantor A", [OFFICE_B]: "Kantor B" };
  const serviceNames = { skck: "SKCK" };

  it("menghitung kantor per pita dengan urutan tetap", () => {
    const offices = buildOfficeStats({
      rows: [
        row({ office_id: OFFICE_A, report_count: 10, over_official_count: 0 }),
        row({ office_id: OFFICE_B, report_count: 10, over_official_count: 5 }),
      ],
      officeNames,
      serviceNames,
    });
    expect(countByBand(offices)).toEqual([
      { band: "jernih", count: 1 },
      { band: "agak-keruh", count: 1 },
      { band: "keruh", count: 0 },
    ]);
  });

  it("mengembalikan semua pita bernilai 0 bila tidak ada kantor", () => {
    expect(countByBand([])).toEqual([
      { band: "jernih", count: 0 },
      { band: "agak-keruh", count: 0 },
      { band: "keruh", count: 0 },
    ]);
  });
});
