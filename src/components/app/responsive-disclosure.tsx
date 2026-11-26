"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ChevronDown } from "@/components/ui/icons";
import { APP_CARD } from "./styles";

// Sama dengan breakpoint "app" di globals.css.
const DESKTOP_QUERY = "(min-width: 769px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;
// HTML server dikirim tertutup (HP dulu), lalu terbuka setelah hidrasi di layar
// lebar. Konten tetap ada di HTML, jadi tidak hilang tanpa JavaScript.
const isDesktopOnServer = () => false;

type Props = { id: string; title: string; children: ReactNode };

// Panel yang dilipat di HP (judul bisa diketuk) dan selalu terbuka di layar
// lebar (judul biasa, tidak bisa dilipat). Memakai <details> bawaan browser,
// jadi keyboard dan pembaca layar sudah tertangani.
export function ResponsiveDisclosure({ id, title, children }: Props) {
  const desktop = useSyncExternalStore(
    subscribe,
    isDesktop,
    isDesktopOnServer,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const open = desktop || mobileOpen;

  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <details
        open={open}
        onToggle={(event) => {
          if (!desktop) setMobileOpen(event.currentTarget.open);
        }}
        className={`group ${APP_CARD}`}
      >
        <summary
          onClick={(event) => {
            if (desktop) event.preventDefault();
          }}
          className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-panel px-4 text-base font-semibold text-app-text [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary active:bg-app-subtle app:min-h-0 app:cursor-default app:px-6 app:pb-0 app:pt-6 app:active:bg-transparent [&::-webkit-details-marker]:hidden"
        >
          <h2 id={`${id}-title`} className="text-base font-semibold">
            {title}
          </h2>
          <span
            aria-hidden="true"
            className="text-app-muted transition-transform duration-150 group-open:rotate-180 app:hidden"
          >
            <ChevronDown size={20} />
          </span>
        </summary>
        <div className="px-4 pb-4 app:px-6 app:pb-6 app:pt-4">{children}</div>
      </details>
    </section>
  );
}
