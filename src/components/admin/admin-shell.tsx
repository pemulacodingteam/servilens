import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/admin/(panel)/actions";
import { BrandMark } from "@/components/ui/brand-mark";
import { SITE } from "@/config/site";
import { AdminNav } from "./admin-nav";

type Props = {
  email: string;
  // Jumlah laporan ditahan; null bila tidak diketahui.
  pendingCount: number | null;
  children: ReactNode;
};

const LOGOUT_BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-app-border-control bg-white px-3 text-xs font-semibold text-app-text transition-colors duration-150 hover:bg-app-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary app:min-h-9";

function Brand() {
  return (
    <Link
      href="/admin"
      aria-label={`${SITE.name}, panel admin`}
      className="flex min-w-0 items-center gap-[9px]"
    >
      <BrandMark size={32} />
      <span className="min-w-0">
        <span className="block truncate text-body-sm font-semibold text-app-text">
          {SITE.name}
        </span>
        <span className="mt-px block truncate text-xs text-app-muted">
          Panel admin
        </span>
      </span>
    </Link>
  );
}

// Dashboard untuk pengelola: sidebar tetap di desktop, bilah atas dan tab
// geser di layar kecil. Warga tidak pernah melihat tampilan ini.
export function AdminShell({ email, pendingCount, children }: Props) {
  return (
    <div data-app-shell className="flex min-h-screen w-full flex-1 bg-white">
      <a
        href="#konten-admin"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-black focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Lewati ke konten
      </a>

      <aside
        aria-label="Panel samping admin"
        className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col overflow-y-auto border-r border-app-border bg-white pb-3.5 pt-3 app:flex"
      >
        <div className="px-3.5 pb-3 pt-0.5">
          <Brand />
        </div>
        <AdminNav variant="side" pendingCount={pendingCount} />
        <div className="min-h-[18px] flex-1" />
        <div className="mx-3 rounded-card border border-app-border bg-app-subtle p-3">
          <p className="text-xs text-app-muted">Masuk sebagai</p>
          <p
            title={email}
            className="mt-0.5 truncate text-xs font-semibold text-app-text"
          >
            {email}
          </p>
          <form action={logoutAction} className="mt-2.5">
            <button type="submit" className={`${LOGOUT_BUTTON} w-full`}>
              Keluar
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-app-border bg-white app:hidden">
          <div className="flex h-14 items-center justify-between gap-3 px-3.5">
            <Brand />
            <form action={logoutAction}>
              <button type="submit" className={LOGOUT_BUTTON}>
                Keluar
              </button>
            </form>
          </div>
          <AdminNav variant="tabs" pendingCount={pendingCount} />
        </header>

        <main
          id="konten-admin"
          tabIndex={-1}
          className="flex w-full max-w-[1360px] flex-col gap-[18px] px-[22px] pb-8 pt-[18px] outline-none max-app:p-3.5"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
