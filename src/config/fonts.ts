import localFont from "next/font/local";

// Hanya subset latin: seluruh konten berbahasa Indonesia. Berkas diambil dari
// paket fontsource supaya tidak menyalin binary ke repo. next/font memasang
// preload dan fallback dengan metrik yang disesuaikan, sehingga tidak ada
// pergeseran tata letak saat font tiba.
export const fontSans = localFont({
  src: "../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--font-jakarta",
  adjustFontFallback: "Arial",
});
