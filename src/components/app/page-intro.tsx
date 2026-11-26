import { ProtectedImage } from "@/components/ui/protected-image";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  // Ilustrasi kecil dekoratif di sisi kanan judul.
  art?: string;
};

// Di HP label kecil di atas judul disembunyikan karena bilah atas sudah memuat
// nama bagiannya. Judul tetap satu-satunya h1 halaman.
export function PageIntro({ eyebrow, title, description, art }: Props) {
  return (
    <header className="rise-in flex max-w-[720px] items-center justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2 hidden text-xs font-semibold uppercase tracking-wider text-app-muted app:block">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight text-app-text">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-sm leading-relaxed text-app-muted">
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
