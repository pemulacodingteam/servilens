"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { RefObject } from "react";
import { BrandMark } from "@/components/ui/brand-mark";
import { CloseIcon } from "@/components/ui/icons";
import { APP_FOOTER_LINKS, APP_NAV } from "@/config/app-nav";
import { SITE } from "@/config/site";
import { AppIcon } from "./app-icon";
import { matchNav, toAriaCurrent } from "./nav-match";

type Props = {
  open: boolean;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onNavigate: () => void;
};

const NAV_ITEM =
  "flex h-11 items-center gap-2.5 rounded-lg border border-transparent px-2.5 text-xs font-medium transition-colors duration-150 [-webkit-tap-highlight-color:transparent] app:h-[34px]";
const NAV_ITEM_IDLE =
  "text-[#525866] hover:bg-app-subtle hover:text-app-text active:bg-app-subtle";
const NAV_ITEM_ACTIVE = "border-[#eef0f6] bg-app-active text-app-primary";
const SIDE_LINK =
  "flex h-11 items-center gap-2.5 rounded-lg px-2.5 text-xs text-app-muted transition-colors duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-app-subtle hover:text-app-text active:bg-app-subtle app:h-[30px]";

export function AppSidebar({
  open,
  closeButtonRef,
  onClose,
  onNavigate,
}: Props) {
  const pathname = usePathname();

  return (
    <aside
      id="app-sidebar"
      aria-label="Panel samping"
      className={`z-30 flex h-screen w-[232px] shrink-0 flex-col overflow-y-auto border-r border-app-border bg-white pb-3.5 pt-3 transition-[transform,visibility] duration-200 app:sticky app:top-0 max-app:fixed max-app:left-0 max-app:top-0 max-app:h-dvh max-app:shadow-drawer ${
        open
          ? "max-app:visible max-app:translate-x-0"
          : "max-app:invisible max-app:-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3.5 pb-3 pt-0.5">
        <Link
          href="/"
          onClick={onNavigate}
          aria-label={`${SITE.name}, ke beranda situs`}
          className="flex min-w-0 items-center gap-[9px]"
        >
          <BrandMark size={32} />
          <span className="min-w-0">
            <span className="flex items-center gap-[5px]">
              <span className="truncate text-[12.5px] font-semibold text-app-text">
                {SITE.name}
              </span>
            </span>
            <span className="mt-px block truncate text-xs text-app-muted">
              Indeks transparansi
            </span>
          </span>
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-app-muted [-webkit-tap-highlight-color:transparent] hover:bg-app-input hover:text-app-text active:bg-app-input app:hidden"
        >
          <CloseIcon size={18} />
        </button>
      </div>

      <nav aria-label="Navigasi aplikasi" className="px-2.5">
        <ul className="flex flex-col gap-0.5">
          {APP_NAV.map((item) => {
            if (item.status === "soon") {
              return (
                <li key={item.label}>
                  <span
                    className={`${NAV_ITEM} justify-between text-app-muted`}
                  >
                    <span className="flex items-center gap-2.5">
                      <AppIcon name={item.icon} />
                      {item.label}
                    </span>
                    <span className="rounded-full bg-app-input px-1.5 py-px text-[11px] font-semibold text-app-text-2">
                      Segera
                    </span>
                  </span>
                </li>
              );
            }

            const match = matchNav(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={toAriaCurrent(match)}
                  className={`${NAV_ITEM} ${match === null ? NAV_ITEM_IDLE : NAV_ITEM_ACTIVE}`}
                >
                  <AppIcon name={item.icon} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="min-h-[18px] flex-1" />

      <ul className="flex flex-col gap-0.5 px-2.5">
        {APP_FOOTER_LINKS.map((link) => (
          <li key={link.label}>
            <Link href={link.href} onClick={onNavigate} className={SIDE_LINK}>
              <AppIcon name={link.icon} />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
