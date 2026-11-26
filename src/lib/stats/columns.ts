// Urutan dan ekspor kolom grafik blok. Murni (tanpa React) supaya bisa dites.

export type SortMode = "default" | "score-asc" | "count-desc";

export const SORT_LABEL: Record<SortMode, string> = {
  default: "Bawaan",
  "score-asc": "Skor terendah",
  "count-desc": "Laporan terbanyak",
};

type Sortable = { score: number; compliant: number; over: number };

// Mengembalikan salinan. Sort bawaan JS stabil, jadi kolom yang nilainya sama
// tetap berurutan seperti aslinya.
export function sortColumns<T extends Sortable>(
  columns: readonly T[],
  mode: SortMode,
): T[] {
  const copy = [...columns];
  if (mode === "score-asc") {
    return copy.sort((a, b) => a.score - b.score);
  }
  if (mode === "count-desc") {
    return copy.sort((a, b) => b.compliant + b.over - (a.compliant + a.over));
  }
  return copy;
}

export type CsvColumn = {
  officeName: string;
  serviceName: string;
  compliant: number;
  over: number;
  score: number;
  officialFeeIdr: number;
  medianPaidIdr: number;
  medianDurationMinutes: number;
};

const CSV_HEADER = [
  "Kantor",
  "Layanan",
  "Sesuai tarif",
  "Di atas tarif",
  "Total laporan",
  "Skor (%)",
  "Tarif resmi (Rp)",
  "Umumnya dibayar (Rp)",
  "Umumnya proses (menit)",
];

// Sel diawali = + - @ bisa dibaca spreadsheet sebagai rumus, jadi diberi
// apostrof di depan. Tanda kutip digandakan sesuai RFC 4180.
export function csvCell(value: string | number): string {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function columnsToCsv(columns: readonly CsvColumn[]): string {
  const rows = columns.map((column) =>
    [
      column.officeName,
      column.serviceName,
      column.compliant,
      column.over,
      column.compliant + column.over,
      column.score,
      column.officialFeeIdr,
      column.medianPaidIdr,
      column.medianDurationMinutes,
    ]
      .map(csvCell)
      .join(","),
  );
  return [CSV_HEADER.map(csvCell).join(","), ...rows].join("\r\n");
}
