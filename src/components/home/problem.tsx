import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal } from "@/components/ui/reveal";

const PROBLEMS = [
  {
    problem: "Biaya resmi tidak diketahui warga",
    response:
      "Servilens menampilkan biaya menurut peraturan, lengkap dengan sumbernya.",
  },
  {
    problem: "Waktu proses sulit dibandingkan",
    response:
      "Estimasi waktu resmi disandingkan dengan lama proses yang dilaporkan warga.",
  },
  {
    problem: "Tidak ada data pembanding antar kantor",
    response:
      "Indeks dihitung per kantor dan per layanan, setelah laporan cukup.",
  },
] as const;

export function Problem() {
  return (
    <section id="masalah" className="scroll-mt-[calc(var(--anchor-gap)_-_6rem)] bg-black py-24 text-white">
      <Container>
        <div className="grid gap-12 desk:grid-cols-[1fr_1.15fr] desk:gap-20">
          <Reveal>
            <Eyebrow tone="dark" className="mb-4">
              Masalah
            </Eyebrow>
            <h2 className="display-2 max-w-[460px]">
              Warga datang ke loket tanpa tahu berapa biaya resmi, berapa lama
              prosesnya, dan apakah pengalamannya wajar.
            </h2>
          </Reveal>
          <ul className="border-t border-line-dark">
            {PROBLEMS.map((item, index) => (
              <li
                key={item.problem}
                className="border-b border-line-dark py-7"
              >
                <Reveal delay={index * 90}>
                  <h3 className="text-[22px] font-medium leading-[1.25] tracking-[-0.02em]">
                    {item.problem}
                  </h3>
                  <p className="mt-2 max-w-[460px] text-[15px] leading-[1.6] text-[#a1a1aa]">
                    {item.response}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
