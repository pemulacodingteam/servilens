import { ProtectedImage } from "@/components/ui/protected-image";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  // Ilustrasi kecil dekoratif di sisi kanan judul.
  art?: string;
};

export function PageIntro({ eyebrow, title, description, art }: Props) {
  return (
    <header className="rise-in flex max-w-[720px] items-center justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-app-muted">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="break-words text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-app-text">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-body-sm leading-normal text-app-muted">
            {description}
          </p>
        ) : null}
      </div>
      {art ? (
        <ProtectedImage src={art} width={72} height={72} className="shrink-0" />
      ) : null}
    </header>
  );
}
