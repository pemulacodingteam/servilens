import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { CanvasBackdrop } from "@/components/ui/canvas-backdrop";
import { ArrowRight } from "@/components/ui/icons";
import { ProtectedImage } from "@/components/ui/protected-image";
import { ART } from "@/config/art";
import { formatDateId, formatFeeRange } from "@/lib/format";
import { getLatestReviewDate, getServices } from "@/lib/services/queries";

// Satu kartu untuk dua kebutuhan: biaya resmi dan jalan masuk ke tiap layanan.
// Memakai data yang sama dengan halaman /layanan, jadi tidak ada angka yang
// ditulis tangan di sini.
function OfficialFeesCard() {
  const services = getServices();
  const reviewedOn = getLatestReviewDate();

  return (
    <section
      aria-labelledby="biaya-resmi-title"
      className="@container relative z-[1] w-full max-w-[520px] rounded-md border border-white/70 bg-white/95 p-5 text-left shadow-float max-md:p-4"
    >
      <h2
        id="biaya-resmi-title"
        className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle"
      >
        Biaya resmi menurut peraturan
      </h2>
      <ul className="mt-3 flex flex-col gap-2">
        {services.map((service) => (
          <li key={service.slug}>
            <Link
              href={`/layanan/${service.slug}`}
              className="group flex min-h-14 items-center gap-3 rounded-control border border-[#ececee] bg-[#fafafa] px-3 py-2.5 text-[#27272a] transition-colors duration-150 hover:border-blue hover:bg-white"
            >
              {/* Di kartu sempit (HP) nama dan harga ditumpuk, di kartu lebar
                  sejajar. Diukur dari lebar kartu, bukan layar, supaya baris
                  tidak pernah menabrak berapa pun lebar kolomnya. */}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-3">
                <span className="min-w-0 break-words text-body-md font-semibold">
                  {service.name}
                </span>
                <span className="whitespace-nowrap text-body-md font-medium tabular-nums text-ink-subtle @sm:text-inherit">
                  {formatFeeRange(service.fees.map((fee) => fee.amountIdr))}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-control bg-[#09090b] text-white transition-[background-color,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:bg-blue"
              >
                <ArrowRight size={11} strokeWidth={2.5} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs leading-[1.5] text-ink-subtle">
        Sumber: peraturan dan standar pelayanan
        {reviewedOn ? `, ditinjau ${formatDateId(reviewedOn)}` : ""}.
      </p>
    </section>
  );
}

// Hero menyatakan penawaran sekali: apa ini, mengapa penting, satu aksi utama.
// Daftar biaya hanya satu kartu sebagai bukti, bukan pengulangan penawaran.
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-ice pb-12 pt-[58px] text-center max-md:pt-10">
      {/* Pola hiasan dimulai di sisi visual, bukan di belakang judul, dan
          disembunyikan di HP karena titik-titiknya akan menabrak teks. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[380px] -z-10 mx-auto hidden aspect-[1376/694] max-w-[1920px] md:block"
      >
        <ProtectedImage src={ART.heroBackground} fill fit="cover" />
      </div>
      <Container>
        <p className="hero-rise mb-[18px] text-xs font-semibold uppercase tracking-[0.07em] text-ink-subtle">
          SDG 16 &middot; Lembaga yang kuat dan transparan
        </p>
        <h1 className="hero-rise display-1 mx-auto mb-5 max-w-[920px] text-balance text-[clamp(36px,4.8vw,60px)] font-bold leading-[1.08] tracking-[-0.025em] [animation-delay:60ms]">
          Ukur seberapa jernih layanan publik di kotamu.
        </h1>
        <p className="hero-rise mx-auto mb-8 max-w-[560px] text-pretty text-base leading-[1.65] text-ink-soft [animation-delay:130ms]">
          Servilens membandingkan biaya resmi dengan yang benar-benar dibayar
          warga, lalu menjadikannya Indeks Kejernihan per kantor dan layanan.
        </p>
        <div className="hero-rise flex flex-wrap items-center justify-center gap-2.5 [animation-delay:200ms]">
          <ButtonLink href="/lapor" variant="black">
            Laporkan pengalamanmu
            <ArrowRight size={12} />
          </ButtonLink>
          <ButtonLink href="/indeks" variant="outline">
            Lihat Indeks Kejernihan
          </ButtonLink>
        </div>

        <div className="hero-rise mt-10 flex justify-center [animation-delay:260ms]">
          <ProtectedImage
            src={ART.heroMain}
            width={640}
            height={478}
            className="fade-edges"
          />
        </div>

        <div className="hero-rise blue-canvas isolate mt-8 min-h-[300px] max-md:p-4 md:p-10 [animation-delay:300ms]">
          <CanvasBackdrop />
          <OfficialFeesCard />
        </div>
      </Container>
    </section>
  );
}
