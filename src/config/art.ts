import { assetUrl } from "./assets";

// Aset visual statis di public/images. Nama berkas ditulis di satu tempat supaya
// komponen tidak menyalin path sendiri-sendiri. Semua WebP; stiker dan
// ilustrasi layanan sudah transparan (latar hijau dari pembuatnya sudah dibuang).
export const ART = {
  patternDark: assetUrl("/images/pattern-section-dark.webp"),
  stickerLens: assetUrl("/images/sticker-01-lens.webp"),
  stickerDroplet: assetUrl("/images/sticker-02-droplet.webp"),
  stickerGridSymbol: assetUrl("/images/sticker-03-grid-symbol.webp"),
  stickerDocument: assetUrl("/images/sticker-04-document.webp"),
  stickerCoin: assetUrl("/images/sticker-05-coin.webp"),
  stickerScale: assetUrl("/images/sticker-06-scale.webp"),
} as const;

// Ilustrasi per layanan, dikunci dengan slug di src/content/services.ts.
// Layanan tanpa ilustrasi tetap tampil dengan huruf awal (lihat ServiceCard).
const SERVICE_ART = new Map<string, string>([
  ["perpanjangan-sim", assetUrl("/images/service-perpanjangan-sim.webp")],
  ["kartu-keluarga", assetUrl("/images/service-kartu-keluarga.webp")],
  ["skck", assetUrl("/images/service-skck.webp")],
]);

export function getServiceArt(slug: string): string | undefined {
  return SERVICE_ART.get(slug);
}
