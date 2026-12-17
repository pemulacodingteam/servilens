import type { Metadata } from "next";
import { AnchorRealign } from "@/components/layout/anchor-realign";
import { fontSans } from "@/config/fonts";
import { SITE } from "@/config/site";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  // "./" dihitung Next.js terhadap alamat halaman yang sedang dirender, jadi
  // tiap halaman (termasuk /layanan/[slug]) menunjuk ke dirinya sendiri.
  alternates: { canonical: "./" },
  title: {
    default: `${SITE.name} | ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${fontSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <AnchorRealign />
      </body>
    </html>
  );
}
