"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppSidebar } from "./app-sidebar";
import { AppTopbar } from "./app-topbar";

// Sama dengan breakpoint "app" di globals.css.
const DESKTOP_QUERY = "(min-width: 769px)";

type Props = { children: ReactNode };

export function AppShell({ children }: Props) {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef(false);

  const close = useCallback((returnFocus: boolean) => {
    restoreFocusRef.current = returnFocus;
    setOpen(false);
  }, []);

  // Fokus dipindah setelah render, karena konten utama masih inert saat laci terbuka.
  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
      return;
    }
    if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    document.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const query = window.matchMedia(DESKTOP_QUERY);
    const onViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener("change", onViewportChange);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      query.removeEventListener("change", onViewportChange);
    };
  }, [open, close]);

  return (
    <div
      data-app-shell
      className="flex min-h-screen w-full flex-1 bg-white"
    >
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-black focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Lewati ke konten
      </a>

      <div
        aria-hidden="true"
        onClick={() => close(true)}
        className={
          open
            ? "fixed inset-0 z-[25] bg-[rgba(17,24,39,0.35)] app:hidden"
            : "hidden"
        }
      />

      <AppSidebar
        open={open}
        closeButtonRef={closeButtonRef}
        onClose={() => close(true)}
        onNavigate={() => close(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-white" inert={open}>
        <AppTopbar
          menuOpen={open}
          menuButtonRef={menuButtonRef}
          onMenuClick={() => setOpen(true)}
        />
        <main
          id="konten-utama"
          tabIndex={-1}
          className="flex w-full max-w-[1360px] flex-col gap-[18px] px-[22px] pb-6 pt-[18px] outline-none max-app:p-3.5"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
