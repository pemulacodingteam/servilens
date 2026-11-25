// Warna semantik grafik dashboard. Kelas ditulis utuh supaya terdeteksi Tailwind.
export type Tone = "success" | "warning" | "danger";

export const TONE_BG: Record<Tone, string> = {
  success: "bg-[#12b76a]",
  warning: "bg-[#f79009]",
  danger: "bg-[#f04438]",
};

export const TONE_STROKE: Record<Tone, string> = {
  success: "stroke-[#12b76a]",
  warning: "stroke-[#f79009]",
  danger: "stroke-[#f04438]",
};
