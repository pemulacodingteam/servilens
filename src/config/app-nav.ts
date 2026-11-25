export type AppIconName = "home" | "list" | "edit" | "activity";

export type AppNavItem =
  | { label: string; icon: AppIconName; status: "ready"; href: string }
  | { label: string; icon: AppIconName; status: "soon" };

// Item berstatus "soon" tampil sebagai teks berlabel, bukan tautan, sampai
// halamannya ada. Ubah ke "ready" dan isi href saat langkahnya selesai.
export const APP_NAV: readonly AppNavItem[] = [
  { label: "Layanan", icon: "list", status: "ready", href: "/layanan" },
  {
    label: "Laporan pengalaman",
    icon: "edit",
    status: "ready",
    href: "/lapor",
  },
  {
    label: "Indeks Kejernihan",
    icon: "activity",
    status: "ready",
    href: "/indeks",
  },
];
