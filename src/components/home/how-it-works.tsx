import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { LazyProtectedImage } from "@/components/ui/lazy-protected-image";
import { ArrowRight, Check } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { MockCard } from "@/components/ui/mock-card";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";

type Step = {
  eyebrow: string;
  title: string;
  body: string;
  points: readonly string[];
  photo: string;
  mock: ReactNode;
};

const FIELD =
  "flex items-center justify-between rounded-[4px] border border-[#e4e4e7] bg-[#fafafa] px-2.5 py-2 text-[10px] text-[#71717a]";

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
  "Tanpa nama petugas dan data pelapor",
  "Tampil setelah laporannya cukup",
] as const;

const STEPS: readonly Step[] = [
  {
    eyebrow: "Ketentuan resmi",
    title: "Lihat aturan sebelum datang ke kantor",
    body: "Setiap layanan menampilkan dokumen, biaya, dan waktu menurut peraturan, lengkap dengan sumber yang bisa dicek.",
    points: [
      "Checklist dokumen per layanan",
      "Biaya dan estimasi waktu resmi",
      "Sumber peraturan dan tanggalnya",
    ],
    photo: "/images/langkah-1.webp",
    mock: (
      <MockCard title="Isi halaman layanan" badge="Per layanan">
        <ul className="flex flex-col gap-[7px]">
          {OFFICIAL_ROWS.map((row) => (
            <li
              key={row}
              className="flex items-center gap-2 rounded-[4px] border border-[#dbeafe] bg-[#f8fbff] px-2.5 py-[7px] text-[11px] text-[#18181b]"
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
    body: "Setelah mengurus, warga mengisi tiga hal singkat. Tidak ada data pribadi pelapor dan tidak ada nama petugas.",
    points: [
      "Biaya yang benar-benar dibayar",
      "Lama proses dari awal sampai selesai",
      "Tanpa nama, tanpa nomor identitas",
    ],
    photo: "/images/langkah-2.webp",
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
    body: "Sistem menghitung jarak antara ketentuan resmi dan laporan warga. Skor tinggi berarti jernih, skor rendah berarti keruh.",
    points: [
      "Indeks per kantor dan per layanan",
      "Hanya tampil bila laporan sudah cukup",
      "Sumber ketentuan dan laporan bisa dicek",
    ],
    photo: "/images/langkah-3.webp",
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
              className="flex items-center gap-2 rounded-[4px] border border-[#dbeafe] bg-[#f8fbff] px-2.5 py-[7px] text-[11px] text-[#18181b]"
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
    <section id="cara-kerja" className="scroll-mt-[calc(var(--anchor-gap)_-_100px)] bg-white pb-[60px] pt-[100px]">
      <Container>
        <Reveal className="mx-auto mb-[76px] max-w-[720px] text-center">
          <Eyebrow className="mb-3.5">Cara kerja</Eyebrow>
          <h2 className="display-2">
            Tiga langkah dari aturan resmi sampai indeks yang bisa dibaca
          </h2>
        </Reveal>
        <div className="flex flex-col gap-[84px]">
          {STEPS.map((step, index) => (
            <div
              key={step.eyebrow}
              className="grid items-center gap-16 max-desk:gap-10 desk:grid-cols-[1fr_1.08fr]"
            >
              <div
                className={`max-w-[430px] max-desk:max-w-none ${index % 2 === 1 ? "desk:order-2" : ""}`}
              >
                <Reveal>
                  <Eyebrow className="mb-3.5">
                    Langkah {index + 1} &middot; {step.eyebrow}
                  </Eyebrow>
                  <h3 className="display-3">{step.title}</h3>
                  <p className="mb-[22px] mt-3.5 text-base leading-[1.6] text-ink-soft">
                    {step.body}
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {step.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2.5 text-sm font-medium text-[#3f3f46]"
                      >
                        <ArrowRight size={13} className="shrink-0 text-[#71717a]" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
              <div className={index % 2 === 1 ? "desk:order-1" : ""}>
                <Reveal delay={120}>
                <div className="blue-canvas aspect-[1.15/1] max-md:aspect-auto max-md:min-h-[360px] p-8">
                  {/* Foto bersifat suasana (dekoratif, disembunyikan dari pembaca
                      layar) dan dimuat lazy. Bila file belum ada, kanvas biru
                      tetap tampil utuh. */}
                  <LazyProtectedImage
                    src={step.photo}
                    fill
                    className="opacity-40 mix-blend-luminosity"
                  />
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
