import type { MetadataRoute } from "next";
import { getServices } from "@/lib/services/queries";

// Hanya halaman publik yang isinya tetap. /lapor dan /indeks bergantung pada
// basis data dan tetap bisa ditemukan lewat tautan.
// Dibaca saat permintaan supaya memakai alamat situs yang diisi di Worker.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  // Tanpa alamat situs di produksi, lebih baik kosong daripada salah.
  if (!configured && process.env.NODE_ENV === "production") return [];
  const base = (configured || "http://localhost:3000").replace(/\/$/, "");
  const paths = [
    "/",
    "/layanan",
    "/lapor",
    "/indeks",
    "/privasi",
    ...getServices().map((service) => `/layanan/${service.slug}`),
  ];
  return paths.map((path) => ({ url: `${base}${path}` }));
}
