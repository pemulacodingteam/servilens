"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";

type Item = { label: string; href: string };

type Props = { items: readonly Item[]; entry: Item };

export function MobileMenu({ items, entry }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  // Fokus kembali ke tombol menu setelah menu ditutup dengan Escape atau tombol.
  useEffect(() => {
    if (wasOpenRef.current && !open) buttonRef.current?.focus();
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Tutup menu" : "Buka menu"}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-control border border-line text-ink transition-colors duration-150 [-webkit-tap-highlight-color:transparent] active:bg-surface"
      >
        {open ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
      </button>
      <nav
        id="mobile-nav"
        aria-label="Navigasi utama"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-white px-6 pb-5 pt-4"
      >
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center py-2 text-base font-medium text-nav"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="pt-2">
            <Link
              href={entry.href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center justify-center rounded-control bg-black text-base font-semibold text-white"
            >
              {entry.label}
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
