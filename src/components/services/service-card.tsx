import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import type { ServiceListItem } from "@/lib/services/list";

// Seluruh kartu bisa diklik lewat tautan pada judul (stretched link), jadi
// pembaca layar mendengar satu tautan bernama jelas, bukan isi kartu penuh.
export function ServiceCard({ service }: { service: ServiceListItem }) {
  return (
    <article className="group relative flex h-full min-w-0 flex-col gap-3 rounded-[10px] border border-app-border bg-white p-4 shadow-card transition-colors duration-150 hover:border-app-border-control hover:bg-app-subtle has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-app-primary">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-app-tint text-[15px] font-bold text-app-primary"
        >
          {service.name.charAt(0)}
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-app-text">
            <Link
              href={`/layanan/${service.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {service.name}
              <span className="sr-only">, lihat syarat dan biaya</span>
            </Link>
          </h3>
          <p className="mt-0.5 text-xs leading-[1.45] text-app-muted">
            {service.scope}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-app-border-subtle pt-3">
        <div>
          <dt className="text-xs text-app-muted">Biaya resmi</dt>
          <dd className="text-[13px] font-semibold text-app-text tabular-nums">
            {service.feeLabel}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-app-muted">Dokumen</dt>
          <dd className="text-[13px] font-semibold text-app-text tabular-nums">
            {service.documentCount} item
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs text-app-muted">Instansi</dt>
          <dd className="text-[13px] text-app-text-2">{service.agency}</dd>
        </div>
      </dl>

      <p
        aria-hidden="true"
        className="mt-auto flex items-center gap-1.5 pt-1 text-xs font-semibold text-app-primary"
      >
        Lihat syarat dan biaya
        <ArrowRight
          size={12}
          className="transition-transform duration-150 group-hover:translate-x-0.5"
        />
      </p>
    </article>
  );
}
