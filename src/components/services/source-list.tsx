import { formatDateId } from "@/lib/format";
import type { Source } from "@/lib/services/schema";

const KIND_LABEL = {
  primer: "Sumber utama",
  sekunder: "Sumber pendukung",
} as const;
const KIND_STYLE = {
  primer: "bg-app-tint text-app-primary-ink",
  sekunder: "bg-app-input text-app-text-2",
} as const;

export function SourceList({ sources }: { sources: readonly Source[] }) {
  return (
    <>
      <ul className="flex flex-col">
        {sources.map((source) => (
          <li
            key={source.title}
            className="border-b border-app-border-subtle py-3 first:pt-0 last:border-b-0 last:pb-0"
          >
            <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${KIND_STYLE[source.kind]}`}
              >
                {KIND_LABEL[source.kind]}
              </span>
              <span className="min-w-0 break-words text-xs text-app-muted">
                {source.publisher}
              </span>
            </div>
            {source.url ? (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="break-words text-sm font-medium leading-normal text-app-primary-ink underline-offset-2 hover:underline"
              >
                {source.title}
                <span className="sr-only"> (buka di tab baru)</span>
              </a>
            ) : (
              <p className="text-sm font-medium leading-normal text-app-text">
                {source.title}
              </p>
            )}
            <p className="mt-1 text-xs text-app-muted">
              Ditinjau {formatDateId(source.reviewedOn)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs leading-normal text-app-muted">
        Sumber utama: peraturan atau standar pelayanan resmi. Sumber pendukung:
        media atau ulasan hukum yang merangkum aturan.
      </p>
    </>
  );
}
