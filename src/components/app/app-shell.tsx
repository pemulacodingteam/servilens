import type { ReactNode } from "react";
import { AppBottomNav } from "./app-bottom-nav";
import { AppSidebar } from "./app-sidebar";
import { AppTopbar } from "./app-topbar";

type Props = { children: ReactNode };

// Layar lebar: sidebar di kiri. HP: bilah atas ringkas dan bilah navigasi di
// bawah. Ruang kosong di bawah konten sebesar bilah bawah (56px) ditambah 24px
// dan area aman, agar baris terakhir tidak pernah tertutup. Jarak antarbagian
// 24px, margin tepi 16px di HP dan 24px di layar lebar (token spacing).
export function AppShell({ children }: Props) {
  return (
    <div data-app-shell className="flex min-h-screen w-full flex-1 bg-white">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-field focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Lewati ke konten
      </a>

      <AppSidebar />

      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <AppTopbar />
        <main
          id="konten-utama"
          tabIndex={-1}
          className="flex w-full max-w-[1360px] flex-col gap-6 px-4 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] pt-6 outline-none app:px-6 app:pb-8"
        >
          {children}
        </main>
      </div>

      <AppBottomNav />
    </div>
  );
}
