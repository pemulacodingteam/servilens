import Link from "next/link";
import { APP_CARD } from "@/components/app/styles";
import { ArrowRight, ChevronRight } from "@/components/ui/icons";
import { ProtectedImage } from "@/components/ui/protected-image";
import { getServiceArt } from "@/config/art";
import type { ServiceListItem } from "@/lib/services/list";

// Seluruh kartu bisa diklik lewat tautan pada judul (stretched link), jadi
// pembaca layar mendengar satu tautan bernama jelas, bukan isi kartu penuh.
// HP: baris ringkas seperti daftar aplikasi (ikon, nama, biaya, dokumen, panah);
// instansi dan teks ajakan hanya di layar lebar, isinya ada di halaman detail.
export function ServiceCard({ service }: { service: ServiceListItem }) {
  const art = getServiceArt(service.slug);

  return (
    <article
      className={`${APP_CARD} relative flex h-full flex-col gap-4 p-4 transition-colors duration-150 hover:bg-app-subtle active:bg-app-subtle has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-app-primary`}
    >
      <div className="flex items-center gap-4 app:items-start">
        {art ? (
          <ProtectedImage
            src={art}
            width={56}
            height={56}
            className="shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-field bg-app-tint text-base font-bold text-app-primary-ink"
          >
            {service.name.charAt(0)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold leading-snug tracking-tight text-app-text">
            <Link
              href={`/layanan/${service.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {service.name}
              <span className="sr-only">, lihat syarat dan biaya</span>
            </Link>
          </h3>
          <p className="mt-1 text-xs leading-normal text-app-muted">
            {service.scope}
          </p>
        </div>
        <span aria-hidden="true" className="shrink-0 text-app-muted app:hidden">
          <ChevronRight size={20} />
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-app-border-subtle pt-4">
        <div className="min-w-0">
          <dt className="text-xs text-app-muted">Biaya resmi</dt>
          <dd className="mt-1 text-sm font-semibold text-app-text tabular-nums">
            {service.feeLabel}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-app-muted">Dokumen</dt>
          <dd className="mt-1 text-sm font-semibold text-app-text tabular-nums">
            {service.documentCount} item
          </dd>
        </div>
        <div className="col-span-2 hidden min-w-0 app:block">
          <dt className="text-xs text-app-muted">Instansi</dt>
          <dd className="mt-1 break-words text-sm leading-normal text-app-text-2">
            {service.agency}
          </dd>
        </div>
      </dl>

      <p
        aria-hidden="true"
        className="mt-auto hidden items-center gap-2 text-xs font-semibold text-app-primary-ink app:flex"
      >
        Lihat syarat dan biaya
        <ArrowRight size={12} />
      </p>
    </article>
  );
}
