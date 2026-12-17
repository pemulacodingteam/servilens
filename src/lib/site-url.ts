// Alamat publik situs untuk URL absolut (canonical, data terstruktur, llms.txt).
// Urutan: NEXT_PUBLIC_SITE_URL, lalu alamat produksi bawaan, lalu localhost
// untuk pengembangan. Cadangan produksi mencegah canonical menunjuk ke
// localhost bila variabel tidak ikut terbaca saat build.
export const DEFAULT_PRODUCTION_URL =
  "https://servilens.pemulacodingteam.workers.dev";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  return process.env.NODE_ENV === "production"
    ? DEFAULT_PRODUCTION_URL
    : "http://localhost:3000";
}
