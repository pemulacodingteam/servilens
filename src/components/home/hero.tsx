import Link from "next/link";
import { APP_ENTRY } from "@/config/site";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { ArrowRight } from "@/components/ui/icons";
import { formatDateId, formatFee, formatFeeRange } from "@/lib/format";
import { getLatestReviewDate, getServices } from "@/lib/services/queries";

// Kedua kartu memakai data layanan yang sama dengan halaman /layanan,
// jadi tidak ada angka yang ditulis tangan di sini.
function ServicePickerCard() {
  const services = getServices();

  return (
    <div className="relative z-[1] w-full max-w-[390px] rounded-md border border-white/70 bg-white/95 p-[18px] text-left shadow-[0_24px_48px_rgba(15,23,42,0.22)]">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#52525b]">
        Cek ketentuan resmi
      </h2>
      <ul className="flex flex-col gap-1.5">
        {services.map((service) => (
          <li key={service.slug}>
            <Link
              href={`/layanan/${service.slug}`}
              className="group flex min-h-11 items-center justify-between gap-3 rounded-[4px] border border-[#ececee] bg-[#fafafa] px-2.5 py-2 text-[#27272a] transition-colors duration-150 hover:border-blue hover:bg-white"
            >
              <span className="min-w-0">
                <span className="block text-xs font-semibold uppercase tracking-[0.04em]">
                  {service.name}
                </span>
                <span className="mt-0.5 block text-xs text-[#52525b]">
                  {formatFeeRange(service.fees.map((fee) => fee.amountIdr))}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-[3px] bg-[#09090b] text-white transition-[background-color,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:bg-blue"
              >
                <ArrowRight size={11} strokeWidth={2.5} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OfficialFeesCard() {
  const services = getServices();
  const reviewedOn = getLatestReviewDate();

  return (
    <section
      aria-labelledby="biaya-resmi-title"
      className="relative flex min-h-[390px] flex-col justify-between rounded-[2px] bg-[#1e293b] p-6 text-left text-white"
    >
      <div>
        <h2
          id="biaya-resmi-title"
          className="text-xs font-semibold uppercase tracking-[0.08em] text-[#cbd5e1]"
        >
          Biaya resmi
        </h2>
        <p className="mt-2 text-[13px] leading-[1.5] text-[#cbd5e1]">
          Tarif yang berlaku menurut peraturan. Bila yang diminta di loket
          berbeda, itu selisih yang akan diukur Servilens.
        </p>
      </div>
      <ul className="flex flex-col">
        {services.flatMap((service) =>
          service.fees.map((fee) => (
            <li
              key={`${service.slug}-${fee.label}`}
              className="flex items-baseline justify-between gap-4 border-t border-white/15 py-3"
            >
              <span className="text-[13px] text-[#e2e8f0]">
                {service.name}
                {service.fees.length > 1 ? `, ${fee.label}` : ""}
              </span>
              <span className="text-xl font-medium tracking-[-0.02em] tabular-nums">
                {formatFee(fee.amountIdr)}
              </span>
            </li>
          )),
        )}
      </ul>
      <p className="text-xs leading-[1.5] text-[#cbd5e1]">
        Sumber: peraturan dan standar pelayanan
        {reviewedOn ? `, ditinjau ${formatDateId(reviewedOn)}` : ""}.
      </p>
    </section>
  );
}

export function Hero() {
  return (
    <section className="bg-white pb-8 pt-[58px] text-center">
      <Container>
        <p className="hero-rise mb-[18px] text-xs font-semibold uppercase tracking-[0.07em] text-[#52525b]">
          SDG 16 &middot; Lembaga yang kuat dan transparan
        </p>
        <h1 className="hero-rise display-1 mx-auto mb-5 max-w-[920px] text-balance text-[clamp(40px,4.8vw,60px)] font-bold leading-[1.08] tracking-[-0.025em] [animation-delay:60ms]">
          Ukur seberapa jernih layanan publik di kotamu.
        </h1>
        <p className="hero-rise mx-auto mb-7 max-w-[560px] text-pretty text-base leading-[1.65] text-ink-soft [animation-delay:130ms]">
          Servilens membandingkan ketentuan resmi (biaya, waktu, dokumen) dengan
          pengalaman warga yang baru saja mengurus, lalu mengubah selisihnya
          menjadi Indeks Kejernihan.
        </p>
        <div className="hero-rise flex flex-wrap items-center justify-center gap-2.5 [animation-delay:200ms]">
          <ButtonLink href="/lapor" variant="outline">
            Laporkan pengalamanmu
          </ButtonLink>
          <ButtonLink href={APP_ENTRY.href} variant="black">
            <ArrowRight size={12} />
            {APP_ENTRY.label}
          </ButtonLink>
        </div>

        <div className="hero-rise mt-11 grid items-stretch gap-4 [animation-delay:300ms] desk:grid-cols-[1.65fr_1fr]">
          <div className="blue-canvas">
            <ServicePickerCard />
          </div>
          <OfficialFeesCard />
        </div>
      </Container>
    </section>
  );
}
