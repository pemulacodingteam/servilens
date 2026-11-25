import { formatDateId } from "@/lib/format";
import type { Source } from "@/lib/services/schema";

const KIND_LABEL = { primer: "Primer", sekunder: "Sekunder" } as const;
const KIND_STYLE = {
  primer: "bg-app-tint text-app-primary",
  sekunder: "bg-app-input text-app-text-2",
} as const;

export function SourceList({ sources }: { sources: readonly Source[] }) {
  return (
    <>
      <ul className="flex flex-col">
        {sources.map((source) => (
          <li
            key={source.title}
            className="border-b border-app-border-subtle py-2.5 first:pt-0 last:border-b-0 last:pb-0"
          >
            <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className={`rounded-full px-1.5 py-px text-xs font-semibold ${KIND_STYLE[source.kind]}`}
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
                className="break-words text-body-sm font-medium leading-[1.4] text-app-primary underline-offset-2 hover:underline"
              >
                {source.title}
                <span className="sr-only"> (buka di tab baru)</span>
              </a>
            ) : (
              <p className="text-body-sm font-medium leading-[1.4] text-app-text">
                {source.title}
              </p>
            )}
            <p className="mt-0.5 text-xs text-app-muted">
              Ditinjau {formatDateId(source.reviewedOn)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs leading-[1.45] text-app-muted">
        Primer: peraturan atau standar pelayanan resmi. Sekunder: media atau
        ulasan hukum yang merangkum aturan.
      </p>
    </>
  );
}
