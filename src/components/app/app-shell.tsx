import type { ReactNode } from "react";
import { AppBottomNav } from "./app-bottom-nav";
import { AppSidebar } from "./app-sidebar";
import { AppTopbar } from "./app-topbar";

type Props = { children: ReactNode };

// Layar lebar: sidebar di kiri. HP: bilah atas ringkas dan bilah navigasi di
// bawah. Ruang kosong di bawah konten sebesar bilah bawah plus area aman, agar
// baris terakhir tidak pernah tertutup.
export function AppShell({ children }: Props) {
  return (
    <div data-app-shell className="flex min-h-screen w-full flex-1 bg-white">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-black focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Lewati ke konten
      </a>

      <AppSidebar />

      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <AppTopbar />
        <main
          id="konten-utama"
          tabIndex={-1}
          className="flex w-full max-w-[1360px] flex-col gap-[18px] px-[22px] pb-6 pt-[18px] outline-none max-app:px-3.5 max-app:pt-3.5 max-app:pb-[calc(5rem+env(safe-area-inset-bottom,0px))]"
        >
          {children}
        </main>
      </div>

      <AppBottomNav />
    </div>
  );
}
