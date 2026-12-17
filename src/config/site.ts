export const SITE = {
  name: "Servilens",
  tagline: "Indeks transparansi layanan publik",
  description:
    "Bandingkan ketentuan resmi layanan publik dengan pengalaman warga yang baru saja mengurus, lalu lihat selisihnya sebagai Indeks Kejernihan.",
  event: "Techcomfest 2027",
  team: "Tim Pemula Coding",
  // Surel kontak publik. Kosong berarti belum ada: footer, data terstruktur,
  // dan llms.txt tidak menampilkan kontak apa pun sampai ini diisi.
  contactEmail: "",
} as const satisfies Record<string, string>;

// Navigasi beranda hanya memuat bagian di halaman ini, sesuai urutan di layar.
// Jalan masuk ke layanan, lapor, dan indeks hanya lewat tombol APP_ENTRY supaya
// pengunjung tidak melihat dua pintu untuk hal yang sama.
export const NAV_ITEMS = [
  { label: "Masalah", href: "/#masalah" },
  { label: "Cara kerja", href: "/#cara-kerja" },
  { label: "FAQ", href: "/#faq" },
] as const;

// Peta situs di footer: halaman aplikasi lalu bagian beranda.
export const FOOTER_ITEMS = [
  { label: "Layanan", href: "/layanan" },
  { label: "Lapor", href: "/lapor" },
  { label: "Indeks", href: "/indeks" },
  ...NAV_ITEMS,
  { label: "Privasi", href: "/privasi" },
] as const;

// Jalan masuk ke area aplikasi (tampilan dashboard). Warga tidak perlu akun,
// jadi tombol ini mengarah langsung ke daftar layanan.
export const APP_ENTRY = { label: "Buka aplikasi", href: "/layanan" } as const;
