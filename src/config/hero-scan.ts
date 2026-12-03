// Geometri daftar biaya di hero yang dipakai animasi pemindai
// (public/lottie/pemindai-biaya*.json). Animasi digambar 1:1 piksel CSS
// terhadap daftar, jadi angka ini harus sama dengan scripts/build-lottie.mjs
// dan dengan kelas baris di components/home/hero.tsx. Tes menjaganya.
//
// Dua varian, mengikuti tata letak baris: sejajar (nama dan harga satu garis,
// kartu selebar `@sm` ke atas) dan bertumpuk (HP). Animasi berpatokan pada
// tepi kanan daftar dan dipangkas induknya, jadi lebar daftar bebas asal tidak
// melebihi `widthPx`. Tinggi harus persis: bila meleset (nama membungkus di
// layar sangat sempit, teks diperbesar) lapisan menyembunyikan diri.
export const HERO_SCAN = {
  rows: 6,
  rowGapPx: 8,
  widthPx: 480,
  inlineRowPx: 60,
  stackedRowPx: 72,
} as const;

export function heroScanHeightPx(rowPx: number): number {
  return HERO_SCAN.rows * rowPx + (HERO_SCAN.rows - 1) * HERO_SCAN.rowGapPx;
}
