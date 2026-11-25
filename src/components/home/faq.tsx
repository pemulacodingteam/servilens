import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { LazyProtectedImage } from "@/components/ui/lazy-protected-image";
import { Reveal } from "@/components/ui/reveal";
import { ART } from "@/config/art";
import { FAQ_ITEMS } from "@/content/faq";
import { FaqAccordion } from "./faq-accordion";

export function Faq() {
  return (
    <section
      id="faq"
      className="scroll-mt-[calc(var(--anchor-gap)_-_6rem)] bg-white py-24"
    >
      <Container>
        <div className="grid items-start gap-14 max-desk:gap-10 desk:grid-cols-[0.85fr_1.65fr]">
          <Reveal>
            <Eyebrow className="mb-3.5">FAQ</Eyebrow>
            <h2 className="display-2">Pertanyaan yang sering muncul</h2>
            <p className="mt-6 max-w-[300px] text-body-md leading-[1.6] text-ink-soft">
              Jawaban singkat soal sumber data, privasi pelapor, dan cara indeks
              dihitung.
            </p>
            <LazyProtectedImage
              src={ART.stickerLens}
              width={132}
              height={132}
              className="mt-8 -rotate-6 drop-shadow-[0_12px_16px_rgba(37,99,235,0.22)] max-desk:hidden"
            />
          </Reveal>
          <Reveal delay={120}>
            <FaqAccordion items={FAQ_ITEMS} />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
