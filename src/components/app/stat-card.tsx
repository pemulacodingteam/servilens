import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

type Props = {
  label: string;
  value: string;
  note: string;
  href?: string;
  linkLabel?: string;
};

export function StatCard({ label, value, note, href, linkLabel }: Props) {
  return (
    <article className="flex min-w-0 flex-col justify-between overflow-hidden rounded-[10px] border border-app-border bg-white shadow-card">
      <div className="px-3.5 pb-3 pt-[13px]">
        <p className="mb-2 text-xs font-medium text-app-text-2">{label}</p>
        <p className="mb-1.5 text-[27px] font-bold leading-[1.08] tracking-[-0.02em] text-app-text tabular-nums">
          {value}
        </p>
        <p className="text-xs text-app-muted">{note}</p>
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
