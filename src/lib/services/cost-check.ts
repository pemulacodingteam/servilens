import { MAX_PAID_IDR } from "@/lib/reports/constants";
import { parseRupiah } from "@/lib/reports/form-data";

export type CostCheckResult =
  | { kind: "empty" }
  | { kind: "invalid"; reason: "format" | "too-large" }
  | { kind: "within"; paidIdr: number; officialIdr: number }
  | { kind: "above"; paidIdr: number; officialIdr: number; excessIdr: number };

// Membandingkan biaya yang diminta dengan tarif resmi satu jenis biaya.
// Hanya menghitung selisih. Tidak menyimpulkan ada pelanggaran: biaya sah di
// luar tarif resmi (mis. pemeriksaan kesehatan) tidak masuk perbandingan ini,
// jadi penjelasannya ada di tampilan, bukan di hasil hitung.
// Format angka sama dengan form laporan (parseRupiah), supaya yang diterima
// di sini juga diterima di sana.
export function checkCost(
  rawPaid: string,
  officialIdr: number,
): CostCheckResult {
  if (rawPaid.trim() === "") return { kind: "empty" };

  const paidIdr = parseRupiah(rawPaid);
  if (Number.isNaN(paidIdr)) return { kind: "invalid", reason: "format" };
  if (paidIdr > MAX_PAID_IDR) return { kind: "invalid", reason: "too-large" };

  if (paidIdr <= officialIdr) return { kind: "within", paidIdr, officialIdr };
  return {
    kind: "above",
    paidIdr,
    officialIdr,
    excessIdr: paidIdr - officialIdr,
  };
}
