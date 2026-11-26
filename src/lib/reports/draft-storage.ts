import {
  DRAFT_STORAGE_KEY,
  hasAnyValue,
  parseDraft,
  serializeDraft,
  type DraftContext,
  type ReportValues,
  type RestoredDraft,
} from "./draft";

// Hanya dipanggil dari browser. Penyimpanan bisa diblokir (mode privat, izin
// situs) atau penuh, jadi setiap akses dibungkus dan hasilnya dikembalikan.
// Form tetap berfungsi tanpa draf bila penyimpanan tidak tersedia.

export function loadDraft(context: DraftContext): RestoredDraft | null {
  try {
    return parseDraft(
      window.localStorage.getItem(DRAFT_STORAGE_KEY),
      context,
      Date.now(),
    );
  } catch {
    return null;
  }
}

export function saveDraft(
  values: ReportValues,
  submissionKey: string | null,
): boolean {
  try {
    if (!hasAnyValue(values)) {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      return true;
    }
    window.localStorage.setItem(
      DRAFT_STORAGE_KEY,
      serializeDraft(values, submissionKey, Date.now()),
    );
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(): boolean {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
