import type { MetadataRoute } from "next";

// Menahan perayap dari area admin. Bukan perlindungan akses: halaman admin
// tetap diamankan oleh pemeriksaan sesi.
// Dibaca saat permintaan supaya memakai alamat situs yang diisi di Worker.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    ...(site ? { sitemap: `${site.replace(/\/$/, "")}/sitemap.xml` } : {}),
  };
}
