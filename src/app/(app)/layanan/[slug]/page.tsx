import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { BUTTON_PRIMARY, LINK_TEXT } from "@/components/app/styles";
import { DocumentChecklist } from "@/components/services/document-checklist";
import { FeeList } from "@/components/services/fee-list";
import { SourceList } from "@/components/services/source-list";
import { InfoIcon } from "@/components/ui/icons";
import { getServiceArt } from "@/config/art";
import { formatDateId } from "@/lib/format";
import { getServiceBySlug, getServices } from "@/lib/services/queries";

type Props = { params: Promise<{ slug: string }> };

// Slug di luar daftar menghasilkan 404 tanpa render dinamis.
export const dynamicParams = false;

export function generateStaticParams() {
  return getServices().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};
  return { title: service.name, description: service.summary };
}

const DT = "text-xs text-app-muted";
const DD = "mt-1 text-sm leading-normal text-app-text";

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const reviewedOn = service.sources
    .map((source) => source.reviewedOn)
    .sort()
    .at(-1);

  return (
    <>
      <PageIntro
        eyebrow="Ketentuan resmi"
        title={service.name}
        description={`${service.scope}. ${service.summary}`}
        art={getServiceArt(service.slug)}
      />

      <p
        role="note"
        className="flex items-start gap-3 rounded-panel border border-app-border bg-app-subtle p-4 text-xs leading-normal text-app-text-2"
      >
        <span aria-hidden="true" className="mt-1 shrink-0 text-app-primary">
          <InfoIcon size={14} />
        </span>
        <span>
          Ringkasan ini ditinjau dari sumber publik
          {reviewedOn ? ` pada ${formatDateId(reviewedOn)}` : ""}. Bukan salinan
          resmi dan bukan situs instansi. Cek dokumen aslinya bila akan
          dijadikan acuan.
        </span>
      </p>

      <div className="grid grid-cols-1 gap-6 wide:grid-cols-[minmax(0,1fr)_31%]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel id="biaya" title="Biaya resmi">
            <FeeList fees={service.fees} />
            {service.otherCosts.length > 0 ? (
              <div className="mt-4 border-t border-app-border-subtle pt-3">
                <h3 className="mb-2 text-xs font-semibold text-app-text-2">
                  Biaya di luar tarif resmi
                </h3>
                <ul className="flex flex-col gap-2">
                  {service.otherCosts.map((cost) => (
                    <li key={cost.label}>
                      <p className="text-sm text-app-text">{cost.label}</p>
                      {cost.note ? (
                        <p className="mt-1 text-xs leading-normal text-app-muted">
                          {cost.note}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Panel>

          <Panel id="dokumen" title="Dokumen persyaratan">
            <DocumentChecklist items={service.documents} />
            {service.documentsNote ? (
              <p className="mt-3 text-xs leading-normal text-app-muted">
                {service.documentsNote}
              </p>
            ) : null}
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Panel id="ringkasan" title="Ringkasan">
            <dl className="flex flex-col gap-3">
              <div>
                <dt className={DT}>Instansi</dt>
                <dd className={DD}>{service.agency}</dd>
              </div>
              {service.validity ? (
                <div>
                  <dt className={DT}>Masa berlaku</dt>
                  <dd className={DD}>{service.validity}</dd>
                </div>
              ) : null}
              <div>
                <dt className={DT}>Waktu proses</dt>
                <dd className={DD}>{service.processing.note}</dd>
              </div>
            </dl>
          </Panel>

          <Panel id="dasar-hukum" title="Dasar hukum">
            <ul className="flex flex-col gap-2">
              {service.legalBasis.map((basis) => (
                <li
                  key={basis}
                  className="text-xs leading-normal text-app-text-2"
                >
                  {basis}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel id="sumber" title="Sumber yang ditinjau">
            <SourceList sources={service.sources} />
          </Panel>
        </div>
      </div>

      <div className="flex flex-col gap-3 app:flex-row app:flex-wrap app:items-center">
        <Link
          href={`/lapor?layanan=${service.slug}`}
          className={BUTTON_PRIMARY}
        >
          Laporkan pengalamanmu
        </Link>
        <Link href="/layanan" className={LINK_TEXT}>
          Kembali ke daftar layanan
        </Link>
      </div>
    </>
  );
}
