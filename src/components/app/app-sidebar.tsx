"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/brand-mark";
import { APP_NAV } from "@/config/app-nav";
import { SITE } from "@/config/site";
import { AppIcon } from "./app-icon";
import { matchNav, toAriaCurrent } from "./nav-match";

const NAV_ITEM =
  "flex h-[34px] items-center gap-2.5 rounded-md border border-transparent px-2.5 text-xs font-medium transition-colors duration-150";
const NAV_ITEM_IDLE =
  "text-app-nav hover:bg-app-subtle hover:text-app-text active:bg-app-subtle";
const NAV_ITEM_ACTIVE = "border-app-border-active bg-app-active text-app-primary";

// Hanya untuk layar lebar. Di HP navigasinya ada di AppBottomNav.
export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside
      id="app-sidebar"
      aria-label="Panel samping"
      className="z-30 hidden h-screen w-[232px] shrink-0 flex-col overflow-y-auto border-r border-app-border bg-white pb-3.5 pt-3 app:sticky app:top-0 app:flex"
    >
      <div className="flex items-center gap-2 px-3.5 pb-3 pt-0.5">
        <Link
          href="/"
          aria-label={`${SITE.name}, ke beranda situs`}
          className="flex min-w-0 items-center gap-[9px]"
        >
          <BrandMark size={32} />
          <span className="min-w-0">
            <span className="flex items-center gap-[5px]">
              <span className="truncate text-body-sm font-semibold text-app-text">
                {SITE.name}
              </span>
            </span>
            <span className="mt-px block truncate text-xs text-app-muted">
              Indeks transparansi
            </span>
          </span>
        </Link>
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
                    <span className="rounded-full bg-app-input px-1.5 py-px text-xs font-semibold text-app-text-2">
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
    </aside>
  );
}
