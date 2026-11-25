import { describe, expect, it } from "vitest";
import {
  blockScale,
  donutArcs,
  scoreCells,
  splitBlocks,
} from "./chart";

describe("donutArcs", () => {
  it("membagi 100 menurut nilai dan menyambung titik awal", () => {
    const arcs = donutArcs([
      { key: "a", value: 1 },
      { key: "b", value: 3 },
    ]);
    expect(arcs).toEqual([
      { key: "a", length: 25, start: 0 },
      { key: "b", length: 75, start: 25 },
    ]);
  });

  it("membuang irisan nol dan mengabaikan nilai negatif", () => {
    const arcs = donutArcs([
      { key: "a", value: 0 },
      { key: "b", value: -4 },
      { key: "c", value: 2 },
    ]);
    expect(arcs).toEqual([{ key: "c", length: 100, start: 0 }]);
  });

  it("mengembalikan daftar kosong bila total nol", () => {
    expect(donutArcs([{ key: "a", value: 0 }])).toEqual([]);
    expect(donutArcs([])).toEqual([]);
  });
});

describe("blockScale", () => {
  it("satu blok satu laporan selama muat di batas baris", () => {
    expect(blockScale(6, 10)).toEqual({ unit: 1, rows: 6 });
    expect(blockScale(10, 10)).toEqual({ unit: 1, rows: 10 });
  });

  it("memperbesar unit bila laporan melebihi batas baris", () => {
    expect(blockScale(11, 10)).toEqual({ unit: 2, rows: 6 });
    expect(blockScale(100, 10)).toEqual({ unit: 10, rows: 10 });
  });

  it("tahan terhadap nol dan nilai negatif", () => {
    expect(blockScale(0, 10)).toEqual({ unit: 1, rows: 1 });
    expect(blockScale(-5, 10)).toEqual({ unit: 1, rows: 1 });
  });
});

describe("splitBlocks", () => {
  it("memetakan jumlah laporan ke blok pada unit 1", () => {
    expect(splitBlocks(6, 4, 1, 10)).toEqual({ good: 6, over: 4 });
    expect(splitBlocks(10, 0, 1, 10)).toEqual({ good: 10, over: 0 });
    expect(splitBlocks(0, 3, 1, 10)).toEqual({ good: 0, over: 3 });
  });

  it("jumlah kecil tetap mendapat satu blok pada unit besar", () => {
    expect(splitBlocks(1, 1, 10, 10)).toEqual({ good: 1, over: 1 });
    expect(splitBlocks(0, 1, 10, 10)).toEqual({ good: 0, over: 1 });
  });

  it("tidak pernah melebihi jumlah baris", () => {
    const result = splitBlocks(60, 40, 10, 10);
    expect(result.good + result.over).toBeLessThanOrEqual(10);
    expect(splitBlocks(500, 500, 1, 10).good).toBeLessThanOrEqual(10);
  });
});

describe("scoreCells", () => {
  it("membulatkan skor ke sel terdekat", () => {
    expect(scoreCells(100, 10)).toBe(10);
    expect(scoreCells(70, 10)).toBe(7);
    expect(scoreCells(43, 10)).toBe(4);
  });

  it("skor positif kecil minimal satu sel, nol tetap kosong", () => {
    expect(scoreCells(3, 10)).toBe(1);
    expect(scoreCells(0, 10)).toBe(0);
  });
});
