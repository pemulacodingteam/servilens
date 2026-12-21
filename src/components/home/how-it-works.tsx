import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ArrowRight, Check } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { LazyProtectedImage } from "@/components/ui/lazy-protected-image";
import { LottieStage } from "@/components/ui/lottie/lottie-stage";
import { MockCard } from "@/components/ui/mock-card";
import { ART } from "@/config/art";
import { LOTTIE } from "@/config/lottie";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";

// Stiker kecil di sudut kanvas biru. Disembunyikan di HP supaya tidak menutupi
// kartu contoh. `className` hanya mengatur posisi dan kemiringan.
type Sticker = { src: string; className: string };

type Step = {
  eyebrow: string;
  title: string;
  body: string;
  sticker: Sticker;
  // Berkas animasi Lottie, dan kartu statis yang tampil sebelum animasi siap.
  lottie: string;
  mock: ReactNode;
};

const FIELD =
  "flex items-center justify-between rounded-control border border-line-card bg-paper px-2.5 py-2 text-xs text-ink-faint";

const OFFICIAL_ROWS = [
  "Dokumen persyaratan",
  "Biaya resmi",
  "Perkiraan waktu",
  "Sumber aturan dan tanggalnya",
] as const;

const REPORT_FIELDS = [
  "Biaya yang benar-benar dibayar",
  "Lama proses",
  "Kantor tempat mengurus",
] as const;

const INDEX_RULES = [
  "Dihitung per kantor, layanan, dan keperluan",
  "Hanya laporan yang lolos pemeriksaan bukan robot",
  "Skor = persen pelapor yang membayar sesuai tarif",
] as const;

const STEPS: readonly Step[] = [
  {
    eyebrow: "Ketentuan resmi",
    sticker: { src: ART.stickerDocument, className: "right-5 top-4 rotate-6" },
    lottie: LOTTIE.servicePage,
    title: "Lihat aturan sebelum datang ke kantor",
    body: "Setiap layanan menampilkan dokumen, biaya, dan waktu menurut peraturan, lengkap dengan sumber dan tanggal tinjau.",
    mock: (
      <MockCard title="Isi halaman layanan" badge="Per layanan">
        <ul className="flex flex-col gap-[7px]">
          {OFFICIAL_ROWS.map((row) => (
            <li
              key={row}
              className="flex items-center gap-2 rounded-control border border-blue-tint bg-blue-wash px-2.5 py-[7px] text-xs text-ink-deep"
            >
              <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-blue-deep">
                <Check size={9} strokeWidth={3} />
              </span>
              {row}
            </li>
          ))}
        </ul>
      </MockCard>
    ),
  },
  {
    eyebrow: "Pengalaman warga",
    sticker: { src: ART.stickerCoin, className: "bottom-4 left-5 -rotate-6" },
    lottie: LOTTIE.reportForm,
    title: "Laporkan pengalaman tanpa akun",
    body: "Setelah mengurus, warga mengisi tiga hal singkat tanpa membuat akun. Tidak ada data pribadi pelapor dan tidak ada nama petugas.",
    mock: (
      <MockCard title="Isi form laporan" badge="Tanpa akun">
        <div className="mb-3 flex flex-col gap-1.5">
          {REPORT_FIELDS.map((field) => (
            <div key={field} className={FIELD}>
              {field}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-control bg-ink-black px-3 py-2 text-xs font-semibold uppercase tracking-[0.05em] text-white">
          Kirim laporan
          <ArrowRight size={11} />
        </div>
      </MockCard>
    ),
  },
  {
    eyebrow: "Indeks Kejernihan",
    sticker: {
      src: ART.stickerDroplet,
      className: "bottom-5 right-6 rotate-3",
    },
    lottie: LOTTIE.indexRules,
    title: "Baca selisihnya sebagai indeks",
    body: "Skor adalah persen pelapor yang membayar sesuai tarif resmi atau lebih murah. Makin tinggi skornya, makin jernih layanannya.",
    mock: (
      <MockCard
        title="Syarat tampilnya indeks"
        badge={`Minimal ${MIN_REPORTS_FOR_STATS} laporan`}
        className="max-w-[350px]"
      >
        <ul className="flex flex-col gap-[7px]">
          {INDEX_RULES.map((rule) => (
            <li
              key={rule}
              className="flex items-center gap-2 rounded-control border border-blue-tint bg-blue-wash px-2.5 py-[7px] text-xs text-ink-deep"
            >
              <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-blue-deep">
                <Check size={9} strokeWidth={3} />
              </span>
              {rule}
            </li>
          ))}
        </ul>
      </MockCard>
    ),
  },
];

export function HowItWorks() {
  return (
    <section
      id="cara-kerja"
      className="scroll-mt-[calc(var(--anchor-gap)_-_100px)] bg-white pb-16 pt-24 max-md:pt-16"
    >
      <Container>
        <Reveal className="mx-auto mb-16 max-w-[720px] text-center">
          <Eyebrow className="mb-3.5">Cara kerja</Eyebrow>
          <h2 className="display-2">
            Tiga langkah dari aturan resmi sampai indeks yang bisa dibaca
          </h2>
        </Reveal>
        <div className="flex flex-col gap-16 max-md:gap-12">
          {STEPS.map((step, index) => (
            <div
              key={step.eyebrow}
              // Baris genap dibalik, jadi lebar kolomnya ikut dibalik agar kanvas sama lebar.
              className={`grid items-center gap-16 max-desk:gap-8 ${index % 2 === 1 ? "desk:grid-cols-[1.08fr_1fr]" : "desk:grid-cols-[1fr_1.08fr]"}`}
            >
              <div
                className={`max-w-[430px] max-desk:max-w-none ${index % 2 === 1 ? "desk:order-2" : ""}`}
              >
                <Reveal>
                  <Eyebrow className="mb-3.5">
                    Langkah {index + 1} &middot; {step.eyebrow}
                  </Eyebrow>
                  <h3 className="display-3">{step.title}</h3>
                  <p className="mt-3.5 text-base leading-[1.6] text-ink-soft">
                    {step.body}
                  </p>
                </Reveal>
              </div>
              <div className={index % 2 === 1 ? "desk:order-1" : ""}>
                <Reveal delay={120}>
                  <div className="blue-canvas isolate min-h-[300px] p-8 max-md:p-4 desk:min-h-[340px]">
                    <LottieStage src={step.lottie} fallback={step.mock} />
                    <LazyProtectedImage
                      src={step.sticker.src}
                      width={104}
                      height={104}
                      className={`absolute z-[2] hidden drop-shadow-[0_10px_14px_rgba(15,23,42,0.28)] md:block ${step.sticker.className}`}
                    />
                  </div>
                </Reveal>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
