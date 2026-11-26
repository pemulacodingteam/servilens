import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/app/page-intro";
import { APP_CARD, BUTTON_PRIMARY } from "@/components/app/styles";
import { ServiceBrowser } from "@/components/services/service-browser";
import { toListItem } from "@/lib/services/list";
import { getServices } from "@/lib/services/queries";

export const metadata: Metadata = {
  title: "Layanan",
  description:
    "Ketentuan resmi layanan publik: biaya, dokumen, dan sumber aturannya.",
};

export default function ServicesPage() {
  const items = getServices().map(toListItem);

  return (
    <>
      <PageIntro
        title="Mau mengurus apa?"
        description="Biaya resmi, dokumen, dan sumber aturan tiap layanan. Ringkasan dari sumber publik, bukan salinan resmi."
      />

      <ServiceBrowser items={items} />

      <section
        aria-labelledby="lapor-cta-title"
        className={`${APP_CARD} flex flex-col gap-4 bg-app-subtle p-4 app:flex-row app:flex-wrap app:items-center app:justify-between app:p-6`}
      >
        <div className="min-w-0 max-w-[560px]">
          <h2
            id="lapor-cta-title"
            className="text-base font-semibold text-app-text"
          >
            Pernah mengurus salah satunya?
          </h2>
          <p className="mt-1 text-xs leading-normal text-app-muted">
            Ceritakan berapa yang kamu bayar dan berapa lama prosesnya. Tanpa
            akun, tanpa nama.
          </p>
        </div>
        <Link href="/lapor" className={BUTTON_PRIMARY}>
          Laporkan pengalamanmu
        </Link>
      </section>
    </>
  );
}
