// Geometri daftar biaya di hero yang dipakai animasi pemindai
// (public/lottie/pemindai-biaya.json). Animasi digambar 1:1 piksel CSS
// terhadap daftar, jadi angka ini harus sama dengan HERO di
// scripts/build-lottie.mjs dan dengan kelas baris di components/home/hero.tsx
// (`@sm:h-[60px]`, `gap-2`). Tes menjaga ketiganya tetap sama.
export const HERO_SCAN = {
  rows: 6,
  rowHeightPx: 60,
  rowGapPx: 8,
  widthPx: 480,
} as const;

export const HERO_SCAN_HEIGHT_PX =
  HERO_SCAN.rows * HERO_SCAN.rowHeightPx +
  (HERO_SCAN.rows - 1) * HERO_SCAN.rowGapPx;
