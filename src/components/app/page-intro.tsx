type Props = { eyebrow?: string; title: string; description?: string };

export function PageIntro({ eyebrow, title, description }: Props) {
  return (
    <header className="rise-in max-w-[720px]">
      {eyebrow ? (
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-app-muted">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-app-text">
        {title}
      </h1>
      {description ? (
        <p className="mt-1.5 text-[13px] leading-normal text-app-muted">
          {description}
        </p>
      ) : null}
    </header>
  );
}
