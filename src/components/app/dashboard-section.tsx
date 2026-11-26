import type { ReactNode } from "react";

type Props = { id: string; title: string; children: ReactNode };

// Bagian dashboard dengan judul terlihat, mengikuti .section-header pada desain.
export function DashboardSection({ id, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2
        id={`${id}-title`}
        className="mb-2.5 text-body-sm font-semibold text-app-heading"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
