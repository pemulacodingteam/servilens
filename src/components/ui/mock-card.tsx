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
      className={`relative z-[1] w-full max-w-[340px] rounded-md bg-white p-[18px] text-left shadow-[0_20px_44px_rgba(15,23,42,0.24)] ${className}`}
    >
      <div className="mb-3 flex items-center justify-between border-b border-[#f1f1f4] pb-2.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#71717a]">
        <span>{title}</span>
        <span>{badge}</span>
      </div>
      {children}
    </div>
  );
}
