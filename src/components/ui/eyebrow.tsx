import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
};

export function Eyebrow({ children, tone = "light", className = "" }: Props) {
  const color = tone === "dark" ? "text-[#a1a1aa]" : "text-ink-soft";
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.08em] ${color} ${className}`}
    >
      {children}
    </p>
  );
}
