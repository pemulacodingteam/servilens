import type { Metadata } from "next";
import type { ReactNode } from "react";

// Area internal: tidak diindeks mesin pencari. Ini bukan perlindungan akses,
// perlindungannya ada di pemeriksaan sesi pada setiap halaman dan aksi.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin Servilens" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return children;
}
