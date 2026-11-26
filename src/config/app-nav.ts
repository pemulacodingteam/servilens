export type AppIconName = "home" | "list" | "edit" | "activity";

// shortLabel dipakai di bilah navigasi bawah (HP), yang lebarnya hanya sepertiga
// layar per item. Nama panjang tetap menjadi nama aksesibel tautannya.
export type AppNavItem =
  | {
      label: string;
      shortLabel: string;
      icon: AppIconName;
      status: "ready";
      href: string;
    }
  | { label: string; icon: AppIconName; status: "soon" };

// Item berstatus "soon" tampil sebagai teks berlabel, bukan tautan, sampai
// halamannya ada. Ubah ke "ready" dan isi href saat langkahnya selesai.
export const APP_NAV: readonly AppNavItem[] = [
  {
    label: "Layanan",
    shortLabel: "Layanan",
    icon: "list",
    status: "ready",
    href: "/layanan",
  },
  {
    label: "Laporan pengalaman",
    shortLabel: "Lapor",
    icon: "edit",
    status: "ready",
    href: "/lapor",
  },
  {
    label: "Indeks Kejernihan",
    shortLabel: "Indeks",
    icon: "activity",
    status: "ready",
    href: "/indeks",
  },
];
