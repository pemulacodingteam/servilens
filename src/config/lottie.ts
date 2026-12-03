import { assetUrl } from "./assets";

// Animasi Lottie di public/lottie, dibuat oleh scripts/build-lottie.mjs.
// Nama berkas ditulis di satu tempat, dan semua rujukan lewat assetUrl()
// seperti aset gambar, supaya cache setahun (public/_headers) tidak menahan
// versi lama saat ASSET_VERSION dinaikkan.
export const LOTTIE = {
  servicePage: assetUrl("/lottie/halaman-layanan.json"),
  reportForm: assetUrl("/lottie/form-laporan.json"),
  indexRules: assetUrl("/lottie/indeks-kejernihan.json"),
  heroScan: assetUrl("/lottie/pemindai-biaya.json"),
  heroScanStacked: assetUrl("/lottie/pemindai-biaya-hp.json"),
} as const;
