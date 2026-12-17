import { SITE } from "@/config/site";
import type { Service } from "@/lib/services/schema";

// Ringkasan situs untuk agen AI, mengikuti format llms.txt: judul, kutipan
// ringkas, lalu daftar tautan. Isinya diambil dari data situs sendiri, tanpa
// klaim baru.
export function buildLlmsTxt(
  siteUrl: string,
  services: readonly Service[],
): string {
  const base = siteUrl.replace(/\/$/, "");
  const email = SITE.contactEmail.trim();

  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    "Warga melapor tanpa akun dan tanpa menyebut nama. Biaya resmi diambil dari peraturan dan standar pelayanan yang sumbernya ditampilkan. Angka per kantor baru tampil di Indeks bila laporannya sudah cukup banyak.",
    "",
    "## Halaman",
    "",
    `- [Beranda](${base}/): penjelasan masalah, cara kerja, dan pertanyaan umum`,
    `- [Layanan](${base}/layanan): ketentuan resmi tiap layanan, biaya, dokumen, dan sumbernya`,
    `- [Lapor](${base}/lapor): form laporan pengalaman mengurus layanan`,
    `- [Indeks](${base}/indeks): Indeks Kejernihan per kantor`,
    `- [Privasi](${base}/privasi): data yang disimpan dan lama penyimpanannya`,
    "",
    "## Layanan",
    "",
    ...services.map(
      (service) =>
        `- [${service.name}](${base}/layanan/${service.slug}): ${service.summary}`,
    ),
    "",
    "## Catatan",
    "",
    `- Dibuat oleh ${SITE.team} untuk ${SITE.event}.`,
    "- Area /admin hanya untuk pengelola dan tidak untuk dirayapi.",
    ...(email ? [`- Kontak: ${email}`] : []),
    "",
  ];
  return lines.join("\n");
}
