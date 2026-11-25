// Perhitungan geometri grafik dashboard. Murni (tanpa React) supaya bisa dites.

export type DonutSlice = { key: string; value: number };
export type DonutArc = { key: string; length: number; start: number };

// Panjang dan titik awal tiap busur donat pada skala 0 sampai 100 (dipakai
// bersama pathLength=100 pada lingkaran SVG). Irisan bernilai 0 dibuang.
export function donutArcs(slices: readonly DonutSlice[]): DonutArc[] {
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);
  if (total <= 0) return [];

  const arcs: DonutArc[] = [];
  let start = 0;
  for (const slice of slices) {
    const value = Math.max(0, slice.value);
    if (value === 0) continue;
    const length = (100 * value) / total;
    arcs.push({ key: slice.key, length, start });
    start += length;
  }
  return arcs;
}

// Skala grafik blok: satu blok mewakili `unit` laporan supaya kolom tidak
// melebihi `maxRows` blok. `rows` adalah tinggi kolom tertinggi dalam blok.
export function blockScale(
  maxCount: number,
  maxRows: number,
): { unit: number; rows: number } {
  const safeMax = Math.max(1, Math.floor(maxCount));
  const unit = Math.max(1, Math.ceil(safeMax / maxRows));
  return { unit, rows: Math.ceil(safeMax / unit) };
}

// Membagi satu kolom menjadi blok "sesuai tarif" (bawah) dan "di atas tarif"
// (atas). Jumlah yang lebih dari nol selalu mendapat minimal satu blok walau
// dibulatkan ke nol, supaya tidak ada kelompok yang tampak kosong. Angka pasti
// tetap ada di teks (tooltip dan label).
export function splitBlocks(
  compliant: number,
  over: number,
  unit: number,
  rows: number,
): { good: number; over: number } {
  const blocks = (count: number) =>
    count <= 0 ? 0 : Math.max(1, Math.round(count / unit));

  const present = (compliant > 0 ? 1 : 0) + (over > 0 ? 1 : 0);
  const total = Math.min(
    rows,
    Math.max(present, blocks(compliant + over)),
  );
  const overBlocks = Math.min(
    blocks(over),
    total - (compliant > 0 ? 1 : 0),
  );
  return { good: total - overBlocks, over: overBlocks };
}

// Jumlah sel terisi pada meteran skor (0 sampai `cells`). Skor di atas nol
// minimal mengisi satu sel.
export function scoreCells(score: number, cells: number): number {
  if (score <= 0) return 0;
  return Math.min(cells, Math.max(1, Math.round((score / 100) * cells)));
}
