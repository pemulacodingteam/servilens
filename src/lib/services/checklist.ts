// Centang daftar dokumen disimpan di perangkat pengguna supaya tidak hilang
// saat halaman dimuat ulang. Berkas ini murni (tanpa akses browser) sehingga
// mudah diuji. Akses localStorage ada di checklist-storage.ts.
//
// Dokumen dikenali dari labelnya, jadi label dalam satu layanan harus unik
// (dijaga oleh tes). Centang untuk label yang sudah tidak ada dibuang saat
// dibaca, sehingga perubahan isi layanan tidak meninggalkan sisa.

export const CHECKLIST_KEY_PREFIX = "servilens:dokumen:v1:";
export const CHECKLIST_TTL_MS = 30 * 24 * 60 * 60 * 1000;
// Toleransi selisih jam perangkat sebelum catatan dianggap berasal dari masa
// depan dan dibuang.
const CLOCK_SKEW_MS = 24 * 60 * 60 * 1000;

export function checklistKey(serviceSlug: string): string {
  return `${CHECKLIST_KEY_PREFIX}${serviceSlug}`;
}

// Hanya mengembalikan label yang masih ada di daftar, sesuai urutan daftar.
// Data rusak, kedaluwarsa, atau dari versi lain dianggap kosong.
export function parseChecklist(
  raw: string | null,
  labels: readonly string[],
  now: number,
): string[] {
  if (raw === null) return [];

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (typeof data !== "object" || data === null) return [];

  const { v, savedAt, checked } = data as Record<string, unknown>;
  if (v !== 1) return [];
  if (typeof savedAt !== "number" || !Number.isFinite(savedAt)) return [];
  if (now - savedAt > CHECKLIST_TTL_MS || savedAt - now > CLOCK_SKEW_MS) {
    return [];
  }
  if (!Array.isArray(checked)) return [];

  const saved = new Set(
    checked.filter((item): item is string => typeof item === "string"),
  );
  return labels.filter((label, index) => {
    return saved.has(label) && labels.indexOf(label) === index;
  });
}

// Null berarti tidak ada yang perlu disimpan, jadi catatan lama dihapus.
export function serializeChecklist(
  checked: readonly string[],
  now: number,
): string | null {
  if (checked.length === 0) return null;
  return JSON.stringify({ v: 1, savedAt: now, checked });
}

export function toggleLabel(
  checked: readonly string[],
  label: string,
): string[] {
  return checked.includes(label)
    ? checked.filter((item) => item !== label)
    : [...checked, label];
}

// Hanya menghitung label yang masih ada di daftar, tanpa menghitung dobel.
export function countChecked(
  checked: readonly string[],
  labels: readonly string[],
): number {
  const selected = new Set(checked);
  return new Set(labels.filter((label) => selected.has(label))).size;
}
