import type { Tone } from "@/components/app/tone";
import type { ClarityBand } from "@/lib/stats/clarity";

export const BAND_TONE: Record<ClarityBand, Tone> = {
  jernih: "success",
  "agak-keruh": "warning",
  keruh: "danger",
};

export const BAND_BADGE: Record<ClarityBand, string> = {
  jernih: "bg-app-success-bg text-app-success-text",
  "agak-keruh": "bg-[#fffaeb] text-[#93370d]",
  keruh: "bg-[#fef3f2] text-[#b42318]",
};

// Ringkasan skor gabungan. Nada sengaja netral: skor adalah pengalaman warga,
// bukan hasil pemeriksaan.
export const BAND_SUMMARY: Record<
  ClarityBand,
  { headline: string; copy: string }
> = {
  jernih: {
    headline: "Layanan publik tergolong jernih",
    copy: "Sebagian besar pelapor membayar sesuai tarif resmi di kantor yang sudah terukur.",
  },
  "agak-keruh": {
    headline: "Ada pelapor yang membayar di atas tarif",
    copy: "Sebagian pelapor membayar lebih dari tarif resmi. Ini pengalaman warga, bukan hasil pemeriksaan.",
  },
  keruh: {
    headline: "Banyak pelapor membayar di atas tarif",
    copy: "Skor rendah berarti ada pola yang perlu dicek, bukan bukti ada pelanggaran.",
  },
};

// Warna data "sesuai tarif" dan "di atas tarif" pada grafik blok dan donat.
export const COMPLIANCE_TONE = {
  compliant: "primary",
  over: "warning",
} as const;
