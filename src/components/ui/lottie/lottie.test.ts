import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ASSET_VERSION } from "@/config/assets";
import { HERO_SCAN, heroScanHeightPx } from "@/config/hero-scan";
import { LOTTIE } from "@/config/lottie";
import { getServices } from "@/lib/services/queries";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import {
  compileProp,
  compileTransform,
  cubicBezier,
  localMatrix,
  multiply,
  trimToDash,
} from "./math";
import { isLottieData, type LottieData } from "./types";

const PUBLIC_DIR = join(process.cwd(), "public");
const MAX_LOTTIE_BYTES = 60 * 1024;

function pathOf(src: string): string {
  return join(PUBLIC_DIR, src.split("?")[0] ?? src);
}

function load(src: string): unknown {
  return JSON.parse(readFileSync(pathOf(src), "utf8"));
}

// Mengumpulkan semua objek properti beranimasi dan semua teks layer.
function walk(
  value: unknown,
  onAnimated: (keys: { t: number; s: number[] }[]) => void,
  onText: (text: string) => void,
) {
  if (Array.isArray(value)) {
    for (const item of value) walk(item, onAnimated, onText);
    return;
  }
  if (typeof value !== "object" || value === null) return;
  const record = value as Record<string, unknown>;
  if (record.a === 1 && Array.isArray(record.k)) {
    onAnimated(record.k as { t: number; s: number[] }[]);
  }
  if (typeof record.t === "string" && "f" in record) onText(record.t);
  for (const child of Object.values(record)) walk(child, onAnimated, onText);
}

describe("hitungan keyframe", () => {
  it("easing selalu mulai di 0 dan berakhir di 1", () => {
    for (const curve of [
      cubicBezier(0.16, 1, 0.3, 1),
      cubicBezier(0.65, 0, 0.35, 1),
      cubicBezier(0.34, 1.56, 0.64, 1),
    ]) {
      expect(curve(0)).toBe(0);
      expect(curve(1)).toBe(1);
    }
  });

  it("easing ease-out cepat di awal, dan linear tepat di tengah", () => {
    expect(cubicBezier(0.16, 1, 0.3, 1)(0.2)).toBeGreaterThan(0.5);
    expect(cubicBezier(0, 0, 1, 1)(0.5)).toBeCloseTo(0.5, 4);
  });

  it("easing membal boleh melewati 1 sebelum mendarat", () => {
    const pop = cubicBezier(0.34, 1.56, 0.64, 1);
    const peak = Math.max(...Array.from({ length: 50 }, (_, i) => pop(i / 50)));
    expect(peak).toBeGreaterThan(1);
  });

  it("interpolasi per dimensi dan menahan nilai di luar rentang", () => {
    const linear = {
      o: { x: [0, 0], y: [0, 0] },
      i: { x: [1, 1], y: [1, 1] },
    };
    const sampler = compileProp(
      {
        a: 1,
        k: [
          { t: 10, s: [0, 100], ...linear },
          { t: 20, s: [100, 0] },
        ],
      },
      [0, 0],
    );
    expect(sampler.animated).toBe(true);
    expect(sampler.at(0)).toEqual([0, 100]);
    expect(sampler.at(15)).toEqual([50, 50]);
    expect(sampler.at(99)).toEqual([100, 0]);
  });

  it("keyframe hold menahan nilai sampai keyframe berikutnya", () => {
    const sampler = compileProp(
      {
        a: 1,
        k: [
          { t: 0, s: [1], h: 1 },
          { t: 10, s: [2] },
        ],
      },
      [0],
    );
    expect(sampler.at(9.9)).toEqual([1]);
    expect(sampler.at(10)).toEqual([2]);
  });

  it("properti statis tidak dianggap beranimasi", () => {
    expect(compileProp({ a: 0, k: 40 }, [0]).animated).toBe(false);
    expect(compileProp({ k: [1, 2, 3] }, [0]).at(5)).toEqual([1, 2, 3]);
    expect(compileProp(undefined, [7]).at(0)).toEqual([7]);
  });

  it("opasitas dibatasi 0 sampai 1", () => {
    expect(compileTransform({ o: { a: 0, k: 250 } }).opacityAt(0)).toBe(1);
    expect(compileTransform({ o: { a: 0, k: -5 } }).opacityAt(0)).toBe(0);
  });
});

describe("matriks transformasi", () => {
  it("skala di sekitar jangkar tidak menggeser titik jangkar", () => {
    const m = localMatrix([20, 10], [20, 10], [200, 50], 0);
    // Titik jangkar (20, 10) harus tetap di (20, 10).
    expect(m[0] * 20 + m[2] * 10 + m[4]).toBeCloseTo(20, 6);
    expect(m[1] * 20 + m[3] * 10 + m[5]).toBeCloseTo(10, 6);
    expect(m[0]).toBe(2);
    expect(m[3]).toBe(0.5);
  });

  it("perkalian dengan identitas tidak mengubah matriks", () => {
    const m = localMatrix([0, 0], [5, 6], [100, 100], 30);
    const product = multiply([1, 0, 0, 1, 0, 0], m);
    product.forEach((value, index) =>
      expect(value).toBeCloseTo(m[index] ?? Number.NaN, 8),
    );
  });

  it("geseran induk ikut menggeser anak", () => {
    const parent = localMatrix([0, 0], [0, -3], [100, 100], 0);
    const child = localMatrix([0, 0], [10, 20], [100, 100], 0);
    const world = multiply(parent, child);
    expect(world[4]).toBe(10);
    expect(world[5]).toBe(17);
  });
});

describe("pemangkas garis", () => {
  it("panjang nol menyembunyikan garis supaya tidak ada titik", () => {
    expect(trimToDash(0, 0).visible).toBe(false);
    expect(trimToDash(40, 40).visible).toBe(false);
  });

  it("panjang dan geseran dihitung dari persen", () => {
    const dash = trimToDash(10, 60);
    expect(dash.visible).toBe(true);
    expect(dash.dasharray).toBe("0.5 2");
    expect(dash.dashoffset).toBe("-0.1");
  });
});

describe("berkas animasi", () => {
  const entries = Object.entries(LOTTIE);

  it("setiap berkas ada, berformat benar, dan dalam anggaran ukuran", () => {
    expect(entries).toHaveLength(5);
    for (const [name, src] of entries) {
      expect(src.startsWith("/lottie/"), name).toBe(true);
      expect(src, name).toContain(`?v=${ASSET_VERSION}`);
      expect(isLottieData(load(src)), name).toBe(true);
      expect(statSync(pathOf(src)).size, name).toBeLessThanOrEqual(
        MAX_LOTTIE_BYTES,
      );
    }
  });

  it("semua gerak kembali ke nilai awal sehingga putaran ulang mulus", () => {
    for (const [name, src] of entries) {
      const data = load(src) as LottieData;
      let checked = 0;
      walk(
        data,
        (keys) => {
          const first = keys[0];
          const last = keys[keys.length - 1];
          expect(first?.t, name).toBe(0);
          expect(last?.t, name).toBe(data.op);
          expect(last?.s, name).toEqual(first?.s);
          checked += 1;
        },
        () => undefined,
      );
      expect(checked, name).toBeGreaterThan(10);
    }
  });

  it("bingkai poster ada di dalam durasi", () => {
    for (const [name, src] of entries) {
      const data = load(src) as LottieData;
      const poster = data.markers?.find((marker) => marker.cm === "poster");
      expect(poster, name).toBeDefined();
      const frame = poster?.tm ?? -1;
      expect(frame, name).toBeGreaterThan(data.ip);
      expect(frame, name).toBeLessThan(data.op);
    }
  });

  it("tidak ada angka contoh: satu-satunya angka adalah syarat minimal laporan", () => {
    const texts: string[] = [];
    for (const [, src] of entries) {
      walk(
        load(src),
        () => undefined,
        (text) => texts.push(text),
      );
    }
    const withDigits = texts.filter((text) => /\d/.test(text));
    expect(withDigits).toEqual([`MINIMAL ${MIN_REPORTS_FOR_STATS} LAPORAN`]);
  });

  it("jumlah titik laporan sama dengan syarat minimal laporan", () => {
    const data = load(LOTTIE.indexRules) as LottieData;
    const dots = data.layers.filter(
      (layer) => "nm" in layer && String(layer.nm).startsWith("Titik terisi"),
    );
    expect(dots).toHaveLength(MIN_REPORTS_FOR_STATS);
  });
});

describe("pemindai biaya di hero", () => {
  const variants = [
    { name: "sejajar", src: LOTTIE.heroScan, rowPx: HERO_SCAN.inlineRowPx },
    {
      name: "bertumpuk",
      src: LOTTIE.heroScanStacked,
      rowPx: HERO_SCAN.stackedRowPx,
    },
  ] as const;
  const heroSource = readFileSync(
    join(process.cwd(), "src/components/home/hero.tsx"),
    "utf8",
  );
  const card = heroSource.slice(
    heroSource.indexOf("function OfficialFeesCard"),
    heroSource.indexOf("export function Hero"),
  );

  it("ukuran tiap varian sama dengan daftar biaya (digambar 1:1 piksel)", () => {
    for (const { name, src, rowPx } of variants) {
      const data = load(src) as LottieData;
      expect(data.w, name).toBe(HERO_SCAN.widthPx);
      expect(data.h, name).toBe(heroScanHeightPx(rowPx));
    }
    // Kartu 520px dikurangi garis tepi dan padding tidak pernah melebihi lebar animasi.
    expect(520 - 2 - 40).toBeLessThanOrEqual(HERO_SCAN.widthPx);
  });

  it("jumlah baris animasi sama dengan jumlah layanan di kartu hero", () => {
    expect(getServices()).toHaveLength(HERO_SCAN.rows);
    for (const { name, src } of variants) {
      const badges = (load(src) as LottieData).layers.filter(
        (layer) =>
          "nm" in layer && String(layer.nm).startsWith("Lencana baris"),
      );
      expect(badges, name).toHaveLength(HERO_SCAN.rows);
    }
  });

  it("kelas baris di hero mengunci tinggi dan jarak yang dipakai animasi", () => {
    expect(card).toContain(`min-h-[${HERO_SCAN.stackedRowPx}px]`);
    expect(card).toContain(`@sm:min-h-[${HERO_SCAN.inlineRowPx}px]`);
    // gap-2 = 0,5rem = 8px pada ukuran dasar 16px.
    expect(HERO_SCAN.rowGapPx).toBe(8);
    expect(card).toContain('<ul className="flex flex-col gap-2">');
  });

  it("varian yang tidak dipakai disembunyikan CSS supaya tidak diunduh", () => {
    expect(card).toContain('className="@sm:hidden"');
    expect(card).toContain('className="hidden @sm:block"');
  });

  it("kartu hero hanya peraga: baris bukan tautan dan tanpa efek hover", () => {
    expect(card).not.toContain("<Link");
    expect(card).not.toContain("href=");
    expect(card).not.toMatch(/hover:|group-hover:/);
  });

  it("hanya bentuk, tanpa teks, sehingga tidak ada angka contoh", () => {
    for (const { name, src } of variants) {
      const data = load(src) as LottieData;
      expect(
        data.layers.some((layer) => layer.ty === 5),
        name,
      ).toBe(false);
    }
  });
});
