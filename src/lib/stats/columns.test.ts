import { describe, expect, it } from "vitest";
import { columnsToCsv, csvCell, sortColumns } from "./columns";

const base = {
  officeName: "Kantor A",
  serviceName: "Layanan",
  officialFeeIdr: 100000,
  medianPaidIdr: 120000,
  medianDurationMinutes: 45,
};

describe("sortColumns", () => {
  const columns = [
    { key: "a", score: 80, compliant: 8, over: 2 },
    { key: "b", score: 30, compliant: 3, over: 7 },
    { key: "c", score: 55, compliant: 20, over: 5 },
  ];

  it("bawaan tidak mengubah urutan dan tidak memutasi input", () => {
    const result = sortColumns(columns, "default");
    expect(result.map((c) => c.key)).toEqual(["a", "b", "c"]);
    expect(result).not.toBe(columns);
  });

  it("skor terendah di depan", () => {
    expect(sortColumns(columns, "score-asc").map((c) => c.key)).toEqual([
      "b",
      "c",
      "a",
    ]);
  });

  it("laporan terbanyak di depan", () => {
    expect(sortColumns(columns, "count-desc").map((c) => c.key)).toEqual([
      "c",
      "a",
      "b",
    ]);
  });
});

describe("csvCell", () => {
  it("menggandakan kutip dan membungkus sel berisi koma", () => {
    expect(csvCell('Kantor "Pusat", Malang')).toBe(
      '"Kantor ""Pusat"", Malang"',
    );
  });

  it("menetralkan awalan rumus spreadsheet", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell("-5")).toBe("'-5");
  });

  it("angka dan teks biasa tidak berubah", () => {
    expect(csvCell(42)).toBe("42");
    expect(csvCell("Biasa")).toBe("Biasa");
  });
});

describe("columnsToCsv", () => {
  it("menulis header dan satu baris per kolom dengan total dihitung", () => {
    const csv = columnsToCsv([{ ...base, compliant: 3, over: 6, score: 33 }]);
    const [header, row] = csv.split("\r\n");
    expect(header.split(",")).toHaveLength(9);
    expect(row).toBe("Kantor A,Layanan,3,6,9,33,100000,120000,45");
  });
});
