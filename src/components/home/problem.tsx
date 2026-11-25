import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal } from "@/components/ui/reveal";

// Section ini hanya memegang masalahnya. Jawabannya ada di "Cara kerja", jadi
// tidak diulang di sini.
const PROBLEMS = [
  "Biaya resmi tidak diketahui warga",
  "Waktu proses sulit dibandingkan",
  "Tidak ada data pembanding antar kantor",
] as const;

export function Problem() {
  return (
    <section
      id="masalah"
      className="scroll-mt-[calc(var(--anchor-gap)_-_6rem)] bg-black py-20 text-white max-md:py-16"
    >
      <Container>
        <div className="grid items-center gap-10 desk:grid-cols-[1fr_1.15fr] desk:gap-20">
          <Reveal>
            <Eyebrow tone="dark" className="mb-4">
              Masalah
            </Eyebrow>
            <h2 className="display-2 max-w-[460px]">
              Warga datang ke loket tanpa pegangan.
            </h2>
          </Reveal>
          <ol className="border-t border-line-dark">
            {PROBLEMS.map((problem, index) => (
              <li
                key={problem}
                className="flex items-baseline gap-5 border-b border-line-dark py-6"
              >
                <Reveal delay={index * 90} className="flex items-baseline gap-5">
                  <span
                    aria-hidden="true"
                    className="text-sm font-medium tabular-nums text-[#71717a]"
                  >
                    0{index + 1}
                  </span>
                  <h3 className="text-[22px] font-medium leading-[1.25] tracking-[-0.02em] max-md:text-xl">
                    {problem}
                  </h3>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
