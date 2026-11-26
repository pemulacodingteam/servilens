// Naikkan nilai ini setiap kali isi berkas di public/brand atau public/images
// diganti. Berkas di sana tanpa hash di nama, jadi URL-nya yang diubah supaya
// cache setahun (immutable, lihat public/_headers) tidak menahan versi lama.
export const ASSET_VERSION = "20261127";

export function assetUrl(path: string): string {
  return `${path}?v=${ASSET_VERSION}`;
}
