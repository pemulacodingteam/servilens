import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/app/page-intro";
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
        description="Pilih layanan untuk melihat biaya resmi, dokumen yang perlu disiapkan, dan sumber aturannya. Ini ringkasan dari sumber publik, bukan salinan resmi."
      />

      <ServiceBrowser items={items} />

      <section
        aria-labelledby="lapor-cta-title"
        className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-app-border bg-app-subtle p-4"
      >
        <div className="min-w-0 max-w-[560px]">
          <h2
            id="lapor-cta-title"
            className="text-body-sm font-semibold text-app-text"
          >
            Pernah mengurus salah satunya?
          </h2>
          <p className="mt-0.5 text-xs leading-[1.5] text-app-muted">
            Ceritakan berapa yang kamu bayar dan berapa lama prosesnya. Tanpa
            akun, tanpa nama.
          </p>
        </div>
        <Link
          href="/lapor"
          className="inline-flex min-h-11 items-center rounded-md bg-app-primary px-4 text-body-sm font-semibold text-white transition-colors duration-150 hover:bg-app-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary app:min-h-9"
        >
          Laporkan pengalamanmu
        </Link>
      </section>
    </>
  );
}
