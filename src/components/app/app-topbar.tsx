"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/brand-mark";
import { ArrowLeft } from "@/components/ui/icons";
import { SITE } from "@/config/site";
import { getBackTarget, getSectionTitle } from "./nav-match";

// Di HP sisi kiri berisi tombol kembali (halaman detail) atau logo yang
// menuju beranda situs; navigasi bagian utama ada di bilah bawah. Di layar
// lebar logo ada di sidebar, jadi di sini hanya judul.
export function AppTopbar() {
  const pathname = usePathname();
  const back = getBackTarget(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-app-border bg-white px-[22px] max-app:px-3.5">
      <div className="flex min-w-0 items-center gap-2.5">
        {back ? (
          <Link
            href={back.href}
            aria-label={`Kembali ke ${back.label}`}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-app-text-2 [-webkit-tap-highlight-color:transparent] hover:bg-app-input active:bg-app-input app:size-8"
          >
            <ArrowLeft size={16} />
          </Link>
        ) : (
          <Link
            href="/"
            aria-label={`${SITE.name}, ke beranda situs`}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md [-webkit-tap-highlight-color:transparent] active:bg-app-input app:hidden"
          >
            <BrandMark size={28} />
          </Link>
        )}
        <p className="truncate text-sm font-semibold text-app-text">
          {getSectionTitle(pathname)}
        </p>
      </div>
      <span className="shrink-0 rounded-full bg-app-primary px-2.5 py-0.5 text-xs font-semibold text-white">
        Bukan situs resmi
      </span>
    </header>
  );
}
