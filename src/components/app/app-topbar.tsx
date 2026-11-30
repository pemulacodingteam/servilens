"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/brand-mark";
import { ArrowLeft } from "@/components/ui/icons";
import { SITE } from "@/config/site";
import { getBackTarget, getSectionTitle } from "./nav-match";

const ICON_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-field [-webkit-tap-highlight-color:transparent] active:bg-app-input";

// Di HP sisi kiri berisi tombol kembali (halaman detail) atau logo yang
// menuju beranda situs; navigasi bagian utama ada di bilah bawah. Judul HP
// memakai label ringkas supaya tidak terpotong di sebelah lencana. Di layar
// lebar logo ada di sidebar, jadi di sini hanya judul penuh.
export function AppTopbar() {
  const pathname = usePathname();
  const back = getBackTarget(pathname);

  return (
    <header
      data-print-hide
      className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-app-border bg-white px-2 app:gap-4 app:px-6"
    >
      <div className="flex min-w-0 items-center gap-1">
        {back ? (
          <Link
            href={back.href}
            aria-label={`Kembali ke ${back.label}`}
            className={`${ICON_BUTTON} text-app-text-2 hover:bg-app-input app:size-10`}
          >
            <ArrowLeft size={20} />
          </Link>
        ) : (
          <Link
            href="/"
            aria-label={`${SITE.name}, ke beranda situs`}
            className={`${ICON_BUTTON} app:hidden`}
          >
            <BrandMark size={28} />
          </Link>
        )}
        <p className="truncate text-base font-semibold text-app-text">
          <span className="app:hidden">
            {getSectionTitle(pathname, "short")}
          </span>
          <span className="hidden app:inline">{getSectionTitle(pathname)}</span>
        </p>
      </div>
      <span className="mr-2 shrink-0 rounded-full bg-app-tint px-3 py-1 text-xs font-semibold text-app-primary-ink app:mr-0">
        Bukan situs resmi
      </span>
    </header>
  );
}
