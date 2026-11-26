"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon } from "@/components/app/app-icon";
import type { AppIconName } from "@/config/app-nav";

const ITEMS: readonly { label: string; href: string; icon: AppIconName }[] = [
  { label: "Laporan", href: "/admin", icon: "list" },
  { label: "Kantor", href: "/admin/kantor", icon: "home" },
  { label: "Riwayat", href: "/admin/riwayat", icon: "activity" },
];

// "side" untuk sidebar desktop, "tabs" untuk bilah geser di layar kecil.
export function AdminNav({ variant }: { variant: "side" | "tabs" }) {
  const pathname = usePathname();
  const side = variant === "side";

  return (
    <nav
      aria-label="Navigasi admin"
      className={side ? "px-2.5" : "px-2.5 pb-2"}
    >
      <ul
        className={
          side ? "flex flex-col gap-0.5" : "flex gap-1 overflow-x-auto"
        }
      >
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          const base = side
            ? "flex h-[34px] items-center gap-2.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150"
            : "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border px-3 text-body-sm font-medium transition-colors duration-150";
          const tone = active
            ? side
              ? "border-app-border-active bg-app-active text-app-primary"
              : "border-transparent bg-app-tint text-app-primary"
            : "border-transparent text-app-nav hover:bg-app-subtle hover:text-app-text";

          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${base} ${tone} focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-app-primary`}
              >
                <AppIcon name={item.icon} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
