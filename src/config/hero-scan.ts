// Geometri daftar biaya di hero yang dipakai animasi pemindai
// (public/lottie/pemindai-biaya.json). Animasi digambar 1:1 piksel CSS
// terhadap daftar, jadi angka ini harus sama dengan HERO di
// scripts/build-lottie.mjs dan dengan kelas di components/home/hero.tsx
// (`@min-[478px]:h-[60px]`, `@min-[478px]:block`, `gap-2`). Tes menjaga semuanya
// tetap sama.
//
// Lebar daftar 478px = kartu maksimal 520px dikurangi garis tepi 2 x 1px dan
// padding 2 x 20px. Animasi hanya tampil saat kartu selebar itu, supaya
// geometrinya pasti tepat dan tidak ada sisi yang terpotong. Padding kartu
// dikunci 20px mulai viewport 600px (di bawahnya 16px) agar daftar tepat 478px
// di semua lebar tempat animasi tampil.
export const HERO_SCAN = {
  rows: 6,
  rowHeightPx: 60,
  rowGapPx: 8,
  widthPx: 478,
} as const;

export const HERO_SCAN_HEIGHT_PX =
  HERO_SCAN.rows * HERO_SCAN.rowHeightPx +
  (HERO_SCAN.rows - 1) * HERO_SCAN.rowGapPx;
