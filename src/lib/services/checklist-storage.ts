import {
  checklistKey,
  parseChecklist,
  serializeChecklist,
} from "./checklist";

// Hanya dipanggil dari browser. Penyimpanan bisa diblokir (mode privat, izin
// situs) atau penuh, jadi setiap akses dibungkus dan hasilnya dikembalikan.
// Daftar tetap bisa dicentang dan dicetak tanpa penyimpanan.

export function loadChecklist(
  serviceSlug: string,
  labels: readonly string[],
): string[] {
  try {
    return parseChecklist(
      window.localStorage.getItem(checklistKey(serviceSlug)),
      labels,
      Date.now(),
    );
  } catch {
    return [];
  }
}

export function saveChecklist(
  serviceSlug: string,
  checked: readonly string[],
): boolean {
  try {
    const value = serializeChecklist(checked, Date.now());
    if (value === null) {
      window.localStorage.removeItem(checklistKey(serviceSlug));
    } else {
      window.localStorage.setItem(checklistKey(serviceSlug), value);
    }
    return true;
  } catch {
    return false;
  }
}
