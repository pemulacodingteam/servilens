import type { ReactNode } from "react";

type Props = {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
};

export function Panel({ id, title, children, className = "" }: Props) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`min-w-0 rounded-card border border-app-border bg-white px-4 py-3.5 shadow-card ${className}`}
    >
      <h2
        id={`${id}-title`}
        className="mb-3 text-body-sm font-semibold text-app-text"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
