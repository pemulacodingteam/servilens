// Warna semantik grafik dashboard. Kelas ditulis utuh supaya terdeteksi Tailwind.
// "primary" dipakai untuk data netral atau "sesuai tarif", tiga lainnya untuk
// pita kejernihan dan status.
export type Tone = "primary" | "success" | "warning" | "danger";

export const TONE_BG: Record<Tone, string> = {
  primary: "bg-app-primary",
  success: "bg-[#12b76a]",
  warning: "bg-[#f79009]",
  danger: "bg-[#f04438]",
};

export const TONE_STROKE: Record<Tone, string> = {
  primary: "stroke-app-primary",
  success: "stroke-[#12b76a]",
  warning: "stroke-[#f79009]",
  danger: "stroke-[#f04438]",
};
