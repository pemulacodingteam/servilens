import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { ArrowRight } from "@/components/ui/icons";
import { LottieOverlay } from "@/components/ui/lottie/lottie-overlay";
import { HERO_SCAN, HERO_SCAN_HEIGHT_PX } from "@/config/hero-scan";
import { LOTTIE } from "@/config/lottie";
import { formatDateId, formatFeeRange } from "@/lib/format";
import { getLatestReviewDate, getServices } from "@/lib/services/queries";

// Satu kartu untuk dua kebutuhan: biaya resmi dan jalan masuk ke tiap layanan.
// Memakai data yang sama dengan halaman /layanan, jadi tidak ada angka yang
// ditulis tangan di sini. Animasi pemindai (lensa melewati tiap baris) hanya
// lapisan hias di atas daftar ini: daftar tetap lengkap tanpa animasi. Tinggi
// baris dikunci 60px (`@sm:h-[60px]`) dan jarak antarbaris `gap-2` agar sama
// dengan geometri animasi, lihat src/config/hero-scan.ts.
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
      <div className="relative mt-3">
        <ul className="flex flex-col gap-2">
          {services.map((service) => (
            <li key={service.slug}>
              <Link
                href={`/layanan/${service.slug}`}
                className="group flex min-h-14 items-center gap-3 rounded-control @sm:h-[60px] @sm:py-0 border border-line-mid bg-paper px-3 py-2.5 text-ink-body transition-colors duration-150 hover:border-blue hover:bg-white"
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
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-control bg-ink-black text-white transition-colors duration-150 group-hover:bg-blue"
                >
                  <ArrowRight size={11} strokeWidth={2.5} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <LottieOverlay
          src={LOTTIE.heroScan}
          width={HERO_SCAN.widthPx}
          height={HERO_SCAN_HEIGHT_PX}
        />
      </div>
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
    <section className="relative isolate overflow-hidden bg-white pb-12 pt-[58px] text-center max-md:pt-10">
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

        <div className="hero-rise blue-canvas isolate mt-12 min-h-[300px] max-md:p-4 md:p-10 [animation-delay:260ms]">
          <OfficialFeesCard />
        </div>
      </Container>
    </section>
  );
}
