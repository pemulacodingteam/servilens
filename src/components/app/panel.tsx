import type { ReactNode } from "react";
import { APP_CARD } from "./styles";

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
      className={`${APP_CARD} p-4 app:p-6 ${className}`}
    >
      <h2
        id={`${id}-title`}
        className="mb-4 text-base font-semibold text-app-text"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
