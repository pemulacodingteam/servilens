import { describe, expect, it } from "vitest";
import { getBackTarget } from "@/components/app/nav-match";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import { isOfficeSlug, officeLookups, progressForOffice } from "./office";
import type { OfficeInfo, ProgressRow } from "./schema";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

const directory: OfficeInfo[] = [
  {
    id: A,
    slug: "satpas-kota-malang",
    name: "Satpas Kota Malang",
    city: "Malang",
  },
  {
    id: B,
    slug: "disdukcapil-kota-malang",
    name: "Disdukcapil Kota Malang",
    city: "Malang",
  },
];

function row(overrides: Partial<ProgressRow> = {}): ProgressRow {
  return {
    office_id: A,
    service_slug: "skck",
    fee_variant: "Baru",
    official_fee_idr: 30000,
    report_count: 1,
    ...overrides,
  };
}

describe("isOfficeSlug", () => {
  it("menerima slug yang sama aturannya dengan basis data", () => {
    for (const slug of ["satpas", "satpas-kota-malang", "a1-b2"]) {
      expect(isOfficeSlug(slug), slug).toBe(true);
    }
  });

  it("menolak huruf besar, garis ganda, spasi, path, dan kosong", () => {
    for (const slug of [
      "",
      "Satpas",
      "satpas--malang",
      "-satpas",
      "satpas-",
      "satpas malang",
      "../admin",
      "satpas/malang",
      "satpas%20malang",
    ]) {
      expect(isOfficeSlug(slug), slug).toBe(false);
    }
  });

  it("menolak slug yang terlalu panjang", () => {
    expect(isOfficeSlug("a".repeat(100))).toBe(true);
    expect(isOfficeSlug("a".repeat(101))).toBe(false);
  });
});

describe("officeLookups", () => {
  it("memetakan id ke nama dan ke slug", () => {
    const { names, slugs } = officeLookups(directory);
    expect(names[A]).toBe("Satpas Kota Malang");
    expect(slugs[B]).toBe("disdukcapil-kota-malang");
    expect(Object.keys(names)).toEqual(Object.keys(slugs));
  });

  it("menghasilkan peta kosong untuk daftar kosong", () => {
    expect(officeLookups([])).toEqual({ names: {}, slugs: {} });
  });
});

describe("progressForOffice", () => {
  const { names } = officeLookups(directory);
  const serviceNames = { skck: "SKCK", "perpanjangan-sim": "Perpanjangan SIM" };

  it("hanya memuat kelompok milik kantor itu", () => {
    const items = progressForOffice({
      rows: [row(), row({ office_id: B }), row({ fee_variant: "Lain" })],
      officeId: A,
      officeNames: names,
      serviceNames,
    });
    expect(items).toHaveLength(2);
    expect(items.every((item) => item.officeId === A)).toBe(true);
  });

  it("tidak membatasi jumlah kelompok satu kantor", () => {
    const rows = Array.from({ length: 12 }, (_, i) =>
      row({ fee_variant: `Jenis ${i}` }),
    );
    expect(
      progressForOffice({
        rows,
        officeId: A,
        officeNames: names,
        serviceNames,
      }),
    ).toHaveLength(12);
  });

  it("tetap tanpa angka dan tidak menampilkan kelompok yang sudah penuh", () => {
    const items = progressForOffice({
      rows: [
        row({ report_count: MIN_REPORTS_FOR_STATS }),
        row({ report_count: 3 }),
      ],
      officeId: A,
      officeNames: names,
      serviceNames,
    });
    expect(items).toHaveLength(1);
    for (const value of Object.values(items[0] ?? {})) {
      expect(typeof value).toBe("string");
    }
  });

  it("kosong bila kantornya tidak punya kelompok", () => {
    expect(
      progressForOffice({
        rows: [row({ office_id: B })],
        officeId: A,
        officeNames: names,
        serviceNames,
      }),
    ).toEqual([]);
  });
});

describe("navigasi halaman kantor", () => {
  it("tombol kembali dari halaman kantor menuju Indeks", () => {
    expect(getBackTarget("/indeks/satpas-kota-malang")?.href).toBe("/indeks");
  });
});
