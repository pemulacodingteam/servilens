import type { ReactNode } from "react";

type Props = {
  title: string;
  badge: string;
  children: ReactNode;
  className?: string;
};

export function MockCard({ title, badge, children, className = "" }: Props) {
  return (
    <div
      aria-hidden="true"
      className={`relative z-[1] w-full max-w-[340px] rounded-md bg-white p-[18px] text-left shadow-float ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line-faint pb-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
        <span>{title}</span>
        <span>{badge}</span>
      </div>
      {children}
    </div>
  );
}
