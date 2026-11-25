"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { RefObject } from "react";
import { ArrowLeft, MenuIcon } from "@/components/ui/icons";
import { getBackTarget, getSectionTitle } from "./nav-match";

type Props = {
  menuOpen: boolean;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  onMenuClick: () => void;
};

export function AppTopbar({ menuOpen, menuButtonRef, onMenuClick }: Props) {
  const pathname = usePathname();
  const back = getBackTarget(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-app-border bg-white px-[22px] max-app:px-3.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onMenuClick}
          aria-expanded={menuOpen}
          aria-controls="app-sidebar"
          aria-label="Buka menu"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-app-border-control text-app-text-2 [-webkit-tap-highlight-color:transparent] active:bg-app-input app:hidden"
        >
          <MenuIcon size={18} />
        </button>
        {back ? (
          <Link
            href={back.href}
            aria-label={`Kembali ke ${back.label}`}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-app-text-2 [-webkit-tap-highlight-color:transparent] hover:bg-app-input active:bg-app-input app:size-8"
          >
            <ArrowLeft size={16} />
          </Link>
        ) : null}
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
