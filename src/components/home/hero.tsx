import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { ArrowRight } from "@/components/ui/icons";
import { LottieOverlay } from "@/components/ui/lottie/lottie-overlay";
import { HERO_SCAN, HERO_SCAN_HEIGHT_PX } from "@/config/hero-scan";
import { LOTTIE } from "@/config/lottie";
import { formatDateId, formatFeeRange } from "@/lib/format";
import { getLatestReviewDate, getServices } from "@/lib/services/queries";

// Kartu ini hanya peraga cara kerja Servilens, bukan menu: barisnya bukan
// tautan, supaya satu-satunya ajakan di hero adalah dua tombol di atasnya.
// Isinya tetap data layanan asli (tanpa angka tulisan tangan), dan animasi
// pemindai (lensa melewati tiap baris, kotak kosong di kanan berganti centang)
// hanya lapisan hias di atasnya. Animasi digambar 1:1 untuk daftar selebar
// 478px, jadi tinggi baris dikunci 60px dan animasi tampil hanya saat kartu
// selebar itu (`@min-[478px]:`); di kartu lebih sempit kartu tampil statis. Padding
// kartu 20px mulai viewport 600px menjaga lebar itu. Lihat
// src/config/hero-scan.ts.
function OfficialFeesCard() {
  const services = getServices();
  const reviewedOn = getLatestReviewDate();

  return (
    <section
      aria-labelledby="biaya-resmi-title"
      className="@container relative z-[1] w-full max-w-[520px] rounded-md border border-white/70 bg-white/95 p-5 text-left shadow-float max-[600px]:p-4"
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
            <li
              key={service.slug}
              className="flex min-h-14 items-center gap-3 rounded-control border border-line-mid bg-paper px-3 py-2.5 text-ink-body @min-[478px]:h-[60px] @min-[478px]:py-0"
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
              {/* Kotak periksa kosong, 24px. Animasi menimpanya dengan centang
                  biru saat baris selesai diperiksa. */}
              <span
                aria-hidden="true"
                className="size-6 shrink-0 rounded-control border border-line-mid bg-white"
              />
            </li>
          ))}
        </ul>
        <LottieOverlay
          src={LOTTIE.heroScan}
          width={HERO_SCAN.widthPx}
          height={HERO_SCAN_HEIGHT_PX}
          className="hidden @min-[478px]:block"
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
