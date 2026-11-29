import { describe, expect, it } from "vitest";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import {
  buildProgress,
  PROGRESS_LIST_LIMIT,
  progressStage,
  STAGE_LABEL,
} from "./progress";
import type { ProgressRow } from "./schema";

const OFFICE_A = "11111111-1111-4111-8111-111111111111";
const OFFICE_B = "22222222-2222-4222-8222-222222222222";
const OFFICE_OFF = "33333333-3333-4333-8333-333333333333";

const officeNames = { [OFFICE_A]: "Kantor A", [OFFICE_B]: "Kantor B" };
const serviceNames = { skck: "SKCK", "perpanjangan-sim": "Perpanjangan SIM" };

function row(overrides: Partial<ProgressRow> = {}): ProgressRow {
  return {
    office_id: OFFICE_A,
    service_slug: "skck",
    fee_variant: "Baru",
    official_fee_idr: 30000,
    report_count: 1,
    ...overrides,
  };
}

describe("progressStage", () => {
  it("memakai dua tahap dengan batas di separuh batas minimum", () => {
    expect(progressStage(1)).toBe("baru-mulai");
    expect(progressStage(Math.floor((MIN_REPORTS_FOR_STATS - 1) / 2))).toBe(
      "baru-mulai",
    );
    expect(progressStage(Math.ceil(MIN_REPORTS_FOR_STATS / 2))).toBe(
      "hampir-cukup",
    );
    expect(progressStage(MIN_REPORTS_FOR_STATS - 1)).toBe("hampir-cukup");
  });

  it("punya label teks untuk setiap tahap", () => {
    expect(STAGE_LABEL["baru-mulai"]).toBe("Baru mulai");
    expect(STAGE_LABEL["hampir-cukup"]).toBe("Hampir cukup");
  });
});

describe("buildProgress", () => {
  it("tidak membawa angka jumlah atau sisa laporan ke tampilan", () => {
    const { items } = buildProgress({
      rows: [row({ report_count: 2 })],
      officeNames,
      serviceNames,
    });
    expect(items).toEqual([
      {
        officeId: OFFICE_A,
        officeName: "Kantor A",
        serviceSlug: "skck",
        serviceName: "SKCK",
        feeVariant: "Baru",
        stage: "baru-mulai",
      },
    ]);
    for (const item of items) {
      for (const value of Object.values(item)) {
        expect(typeof value).toBe("string");
      }
    }
  });

  it("tidak pernah menampilkan kelompok yang sudah mencapai batas minimum", () => {
    const { items, totalGroups } = buildProgress({
      rows: [
        row({ report_count: MIN_REPORTS_FOR_STATS }),
        row({ report_count: MIN_REPORTS_FOR_STATS + 3, fee_variant: "Lain" }),
      ],
      officeNames,
      serviceNames,
    });
    expect(items).toEqual([]);
    expect(totalGroups).toBe(0);
  });

  it("mengurutkan tahap lanjut dulu, lalu nama, bukan jumlah", () => {
    const { items } = buildProgress({
      rows: [
        row({ office_id: OFFICE_B, report_count: 1 }),
        row({ office_id: OFFICE_B, report_count: 4, fee_variant: "Lain" }),
        row({ office_id: OFFICE_A, report_count: 3, fee_variant: "Tiga" }),
        row({ office_id: OFFICE_A, report_count: 4, fee_variant: "Empat" }),
        row({ office_id: OFFICE_A, report_count: 2, fee_variant: "Dua" }),
      ],
      officeNames,
      serviceNames,
    });
    // Tiga dan empat laporan sama-sama "hampir cukup", jadi urutannya nama
    // dan tidak menunjukkan mana yang lebih banyak.
    expect(items.map((i) => [i.officeName, i.feeVariant, i.stage])).toEqual([
      ["Kantor A", "Empat", "hampir-cukup"],
      ["Kantor A", "Tiga", "hampir-cukup"],
      ["Kantor B", "Lain", "hampir-cukup"],
      ["Kantor A", "Dua", "baru-mulai"],
      ["Kantor B", "Baru", "baru-mulai"],
    ]);
  });

  it("melewati kantor nonaktif dan layanan yang tidak dikenal", () => {
    const { items, totalGroups } = buildProgress({
      rows: [
        row({ office_id: OFFICE_OFF }),
        row({ service_slug: "layanan-hantu" }),
        row({ office_id: OFFICE_B }),
      ],
      officeNames,
      serviceNames,
    });
    expect(items.map((i) => i.officeId)).toEqual([OFFICE_B]);
    expect(totalGroups).toBe(1);
  });

  it("membatasi daftar tetapi tetap melaporkan jumlah seluruhnya", () => {
    const rows = Array.from({ length: PROGRESS_LIST_LIMIT + 3 }, (_, i) =>
      row({ fee_variant: `Jenis ${i}` }),
    );
    const { items, totalGroups } = buildProgress({
      rows,
      officeNames,
      serviceNames,
    });
    expect(items).toHaveLength(PROGRESS_LIST_LIMIT);
    expect(totalGroups).toBe(PROGRESS_LIST_LIMIT + 3);
  });

  it("mengabaikan baris dengan nol laporan dan menerima batas nol atau negatif", () => {
    expect(
      buildProgress({
        rows: [row({ report_count: 0 })],
        officeNames,
        serviceNames,
      }).items,
    ).toEqual([]);
    const none = buildProgress({
      rows: [row()],
      officeNames,
      serviceNames,
      limit: -1,
    });
    expect(none.items).toEqual([]);
    expect(none.totalGroups).toBe(1);
  });

  it("mengembalikan hasil kosong bila tidak ada baris", () => {
    expect(buildProgress({ rows: [], officeNames, serviceNames })).toEqual({
      items: [],
      totalGroups: 0,
    });
  });
});
