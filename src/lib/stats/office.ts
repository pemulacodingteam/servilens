import { buildProgress, type GroupProgress } from "./progress";
import type { OfficeInfo, ProgressRow } from "./schema";

// Slug kantor sama dengan aturan di basis data. Diperiksa sebelum query supaya
// alamat sembarang tidak sampai ke basis data.
export const OFFICE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_OFFICE_SLUG_LENGTH = 100;

export function isOfficeSlug(value: string): boolean {
  return value.length <= MAX_OFFICE_SLUG_LENGTH && OFFICE_SLUG.test(value);
}

// Peta id ke nama dan id ke slug dari daftar kantor aktif.
export function officeLookups(directory: readonly OfficeInfo[]): {
  names: Record<string, string>;
  slugs: Record<string, string>;
} {
  return {
    names: Object.fromEntries(directory.map((o) => [o.id, o.name])),
    slugs: Object.fromEntries(directory.map((o) => [o.id, o.slug])),
  };
}

type ProgressInput = {
  rows: readonly ProgressRow[];
  officeId: string;
  officeNames: Readonly<Record<string, string>>;
  serviceNames: Readonly<Record<string, string>>;
};

// Semua kelompok satu kantor yang sedang menuju indeks, tanpa batas jumlah
// karena satu kantor hanya punya beberapa layanan. Tetap tahap kasar, tanpa
// angka (lihat progress.ts).
export function progressForOffice({
  rows,
  officeId,
  officeNames,
  serviceNames,
}: ProgressInput): GroupProgress[] {
  return buildProgress({
    rows: rows.filter((row) => row.office_id === officeId),
    officeNames,
    serviceNames,
    limit: Number.MAX_SAFE_INTEGER,
  }).items;
}
