import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { FAQ_ITEMS } from "@/content/faq";

// Atribut name membuat <details> saling eksklusif tanpa JavaScript.
// Disebar sebagai objek agar tidak bergantung pada tipe DetailsHTMLAttributes.
const EXCLUSIVE_GROUP = { name: "faq" };

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-[calc(var(--anchor-gap)_-_6rem)] bg-white py-24">
      <Container>
        <div className="grid items-start gap-14 max-desk:gap-10 desk:grid-cols-[0.85fr_1.65fr]">
          <div>
            <Eyebrow className="mb-3.5">FAQ</Eyebrow>
            <h2 className="display-2">Pertanyaan yang sering muncul</h2>
            <p className="mt-6 max-w-[300px] text-[15px] leading-[1.6] text-ink-soft">
              Jawaban singkat soal sumber data, privasi pelapor, dan cara indeks
              dihitung.
            </p>
          </div>
          <div className="border-t border-line">
            {FAQ_ITEMS.map((item, index) => (
              <details
                key={item.question}
                {...EXCLUSIVE_GROUP}
                open={index === 0}
                className="group border-b border-line"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 min-h-11 py-[18px] text-left text-base font-medium [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-base leading-none text-[#52525b]"
                  >
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">&times;</span>
                  </span>
                </summary>
                <p className="pb-[18px] pr-7 text-[15px] leading-[1.6] text-ink-soft">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
