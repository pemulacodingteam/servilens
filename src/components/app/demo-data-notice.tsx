import { DEMO_DATA_NOTICE } from "@/config/demo-data";

// Bukan landmark aside: aside di dalam main bisa menurunkan skor aksesibilitas.
export function DemoDataNotice() {
  if (!DEMO_DATA_NOTICE.enabled) return null;

  return (
    <div
      role="note"
      className="flex max-w-[720px] flex-col gap-2 rounded-field border border-app-border bg-app-subtle p-4 app:flex-row app:items-start app:gap-3"
    >
      <span className="shrink-0 self-start rounded-full bg-app-tint px-3 py-1 text-xs font-semibold text-app-primary-ink">
        {DEMO_DATA_NOTICE.label}
      </span>
      <p className="min-w-0 text-sm leading-relaxed text-app-text-2">
        {DEMO_DATA_NOTICE.body}
      </p>
    </div>
  );
}
