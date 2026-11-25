import { Check } from "@/components/ui/icons";
import type { NoteItem } from "@/lib/services/schema";

export function DocumentChecklist({ items }: { items: readonly NoteItem[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <li
          key={item.label}
          className="flex items-start gap-2.5 border-b border-app-border-subtle py-2.5 first:pt-0 last:border-b-0 last:pb-0"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-control bg-app-tint text-app-primary"
          >
            <Check size={10} strokeWidth={3} />
          </span>
          <div className="min-w-0">
            <p className="text-body-sm text-app-text">{item.label}</p>
            {item.note ? (
              <p className="mt-0.5 text-xs leading-[1.45] text-app-muted">
                {item.note}
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
