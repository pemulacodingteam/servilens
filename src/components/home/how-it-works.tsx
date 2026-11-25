import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ArrowRight, Check } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { MockCard } from "@/components/ui/mock-card";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";

type Step = {
  eyebrow: string;
  title: string;
  body: string;
  mock: ReactNode;
};

const FIELD =
  "flex items-center justify-between rounded-[4px] border border-[#e4e4e7] bg-[#fafafa] px-2.5 py-2 text-[11px] text-[#71717a]";

const OFFICIAL_ROWS = [
  "Dokumen persyaratan",
  "Biaya resmi",
  "Estimasi waktu",
  "Sumber aturan dan tanggalnya",
] as const;

const REPORT_FIELDS = [
  "Biaya yang benar-benar dibayar",
  "Lama proses",
  "Kantor tempat mengurus",
] as const;

const INDEX_RULES = [
  "Dihitung per kantor, layanan, dan jenis biaya",
  "Hanya laporan yang lolos anti-spam",
  "Skor = persen pelapor yang membayar sesuai tarif",
] as const;

const STEPS: readonly Step[] = [
  {
    eyebrow: "Ketentuan resmi",
    title: "Lihat aturan sebelum datang ke kantor",
    body: "Setiap layanan menampilkan dokumen, biaya, dan waktu menurut peraturan, lengkap dengan sumber dan tanggal tinjau.",
    mock: (
      <MockCard title="Isi halaman layanan" badge="Per layanan">
        <ul className="flex flex-col gap-[7px]">
          {OFFICIAL_ROWS.map((row) => (
            <li
              key={row}
              className="flex items-center gap-2 rounded-[4px] border border-[#dbeafe] bg-[#f8fbff] px-2.5 py-[7px] text-xs text-[#18181b]"
            >
              <span className="inline-flex size-3.5 items-center justify-center rounded-full bg-[#dbeafe] text-blue">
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
        <div className="flex items-center justify-between rounded-[4px] bg-[#09090b] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.05em] text-white">
          Kirim laporan
          <ArrowRight size={11} />
        </div>
      </MockCard>
    ),
  },
  {
    eyebrow: "Indeks Kejernihan",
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
              className="flex items-center gap-2 rounded-[4px] border border-[#dbeafe] bg-[#f8fbff] px-2.5 py-[7px] text-xs text-[#18181b]"
            >
              <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-blue">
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
              className="grid items-center gap-16 max-desk:gap-8 desk:grid-cols-[1fr_1.08fr]"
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
                  <div className="blue-canvas min-h-[300px] p-8 max-md:p-4 desk:min-h-[340px]">
                    {step.mock}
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
