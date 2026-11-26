// Warna semantik grafik dashboard. Kelas ditulis utuh supaya terdeteksi Tailwind.
// "primary" dipakai untuk data netral atau "sesuai tarif", tiga lainnya untuk
// pita kejernihan dan status.
export type Tone = "primary" | "success" | "warning" | "danger";

export const TONE_BG: Record<Tone, string> = {
  primary: "bg-app-primary",
  success: "bg-tone-success",
  warning: "bg-tone-warning",
  danger: "bg-tone-danger",
};

export const TONE_STROKE: Record<Tone, string> = {
  primary: "stroke-app-primary",
  success: "stroke-tone-success",
  warning: "stroke-tone-warning",
  danger: "stroke-tone-danger",
};
