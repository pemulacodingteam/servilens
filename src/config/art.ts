// Aset visual statis di public/images. Nama berkas ditulis di satu tempat supaya
// komponen tidak menyalin path sendiri-sendiri. Semua WebP; stiker dan
// ilustrasi layanan sudah transparan (latar hijau dari pembuatnya sudah dibuang).
export const ART = {
  heroBackground: "/images/hero-background.webp",
  heroMain: "/images/hero-main-visual.webp",
  patternBlue: "/images/pattern-section-blue.webp",
  patternDark: "/images/pattern-section-dark.webp",
  stickerLens: "/images/sticker-01-lens.webp",
  stickerDroplet: "/images/sticker-02-droplet.webp",
  stickerGridSymbol: "/images/sticker-03-grid-symbol.webp",
  stickerDocument: "/images/sticker-04-document.webp",
  stickerCoin: "/images/sticker-05-coin.webp",
  stickerScale: "/images/sticker-06-scale.webp",
} as const;

// Ilustrasi per layanan, dikunci dengan slug di src/content/services.ts.
// Layanan tanpa ilustrasi tetap tampil dengan huruf awal (lihat ServiceCard).
const SERVICE_ART = new Map<string, string>([
  ["perpanjangan-sim", "/images/service-perpanjangan-sim.webp"],
  ["kartu-keluarga", "/images/service-kartu-keluarga.webp"],
  ["skck", "/images/service-skck.webp"],
]);

export function getServiceArt(slug: string): string | undefined {
  return SERVICE_ART.get(slug);
}
