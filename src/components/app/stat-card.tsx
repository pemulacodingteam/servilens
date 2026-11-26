import Link from "next/link";
import type { ReactNode } from "react";
import { CountUp } from "@/components/ui/count-up";
import { ArrowRight } from "@/components/ui/icons";
import { APP_CARD } from "./styles";

type Props = {
  label: string;
  value: string;
  note: string;
  href?: string;
  linkLabel?: string;
  // Mini grafik dekoratif di kanan angka (aria-hidden), angka tetap ada sebagai teks.
  chart?: ReactNode;
  // Jeda masuk dalam milidetik untuk stagger antar kartu. Kartu tidak punya
  // efek hover: hover hanya untuk tautan dan tombol.
  delay?: number;
};

// HP: kartu ringkas (label dan angka saja) agar tiga kartu muat sebaris.
// Catatan, mini grafik, dan tautan hanya di layar lebar; isinya sudah ada di
// bagian lain halaman dan menu bawah.
export function StatCard({
  label,
  value,
  note,
  href,
  linkLabel,
  chart,
  delay = 0,
}: Props) {
  return (
    <article
      style={{ animationDelay: `${delay}ms` }}
      className={`${APP_CARD} rise-in flex h-full flex-col justify-between overflow-hidden`}
    >
      <div className="p-3 app:p-4">
        <p className="mb-1 text-xs font-medium text-app-text-2 app:mb-2">
          {label}
        </p>
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-2xl font-bold leading-tight tracking-tight text-app-text tabular-nums">
              {/^\d+$/.test(value) ? <CountUp value={Number(value)} /> : value}
            </p>
            <p className="mt-1 hidden text-xs text-app-muted app:block">
              {note}
            </p>
          </div>
          {chart ? (
            <div aria-hidden="true" className="hidden shrink-0 app:block">
              {chart}
            </div>
          ) : null}
        </div>
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="hidden min-h-10 items-center justify-center gap-2 border-t border-app-border-subtle bg-app-subtle px-4 py-2 text-xs font-medium text-app-text-2 transition-colors duration-150 hover:bg-app-subtle-hover active:bg-app-subtle-hover focus-visible:outline-2 -outline-offset-2 focus-visible:outline-app-primary app:flex"
        >
          {linkLabel}
          <ArrowRight size={12} />
        </Link>
      ) : null}
    </article>
  );
}
