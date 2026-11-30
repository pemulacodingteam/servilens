"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAV } from "@/config/app-nav";
import { AppIcon } from "./app-icon";
import { matchNav, toAriaCurrent } from "./nav-match";

const ITEMS = APP_NAV.flatMap((item) =>
  item.status === "ready" ? [item] : [],
);

const LINK =
  "group flex h-14 flex-col items-center justify-center gap-1 px-2 text-xs [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 -outline-offset-2 focus-visible:outline-app-primary";
const LINK_IDLE = "font-medium text-app-muted";
const LINK_ACTIVE = "font-semibold text-app-primary-ink";

const PILL =
  "inline-flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-150";
const PILL_IDLE = "group-active:bg-app-input";
const PILL_ACTIVE = "bg-app-tint";

// Navigasi utama di HP: bilah tetap di bawah layar, dalam jangkauan ibu jari.
// Tinggi 56px sehingga tiap target jauh di atas 44px. Hanya tampil di bawah
// breakpoint "app"; di layar lebar navigasinya ada di sidebar.
export function AppBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      data-print-hide
      aria-label="Navigasi aplikasi"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-app-border bg-white pb-[env(safe-area-inset-bottom,0px)] app:hidden"
    >
      <ul className="mx-auto flex max-w-[560px]">
        {ITEMS.map((item) => {
          const match = matchNav(pathname, item.href);
          const active = match !== null;
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={toAriaCurrent(match)}
                className={`${LINK} ${active ? LINK_ACTIVE : LINK_IDLE}`}
              >
                <span className={`${PILL} ${active ? PILL_ACTIVE : PILL_IDLE}`}>
                  <AppIcon name={item.icon} size={20} />
                </span>
                <span className="max-w-full truncate leading-none">
                  {item.shortLabel}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
