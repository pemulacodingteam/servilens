import Link from "next/link";
import type { ReactNode } from "react";
import { CountUp } from "@/components/ui/count-up";
import { ArrowRight } from "@/components/ui/icons";

type Props = {
  label: string;
  value: string;
  note: string;
  href?: string;
  linkLabel?: string;
  // Mini grafik dekoratif di kanan angka (aria-hidden), angka tetap ada sebagai teks.
  chart?: ReactNode;
  // Jeda masuk dalam milidetik untuk stagger antar kartu. Hover hanya mengubah
  // border dan bayangan: animasi rise-in (fill both) menahan transform.
  delay?: number;
};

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
      className="rise-in flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-[10px] border border-app-border bg-white shadow-card transition-[border-color,box-shadow] duration-200 hover:border-app-border-control hover:shadow-card-hover"
    >
      <div className="px-3.5 pb-3 pt-[13px]">
        <p className="mb-2 text-xs font-medium text-app-text-2">{label}</p>
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="mb-1.5 text-[27px] font-bold leading-[1.08] tracking-[-0.02em] text-app-text tabular-nums">
              {/^\d+$/.test(value) ? <CountUp value={Number(value)} /> : value}
            </p>
            <p className="text-xs text-app-muted">{note}</p>
          </div>
          {chart ? (
            <div aria-hidden="true" className="shrink-0">
              {chart}
            </div>
          ) : null}
        </div>
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="flex min-h-11 items-center justify-center gap-1.5 border-t border-app-border-subtle bg-app-subtle px-3.5 py-2 text-xs font-medium text-app-text-2 transition-colors duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-[#f1f3f7] active:bg-[#f1f3f7] app:min-h-0"
        >
          {linkLabel}
          <ArrowRight size={12} />
        </Link>
      ) : null}
    </article>
  );
}
