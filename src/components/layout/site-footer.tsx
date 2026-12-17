import { LazyProtectedImage } from "@/components/ui/lazy-protected-image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { ArrowRight } from "@/components/ui/icons";
import { ART } from "@/config/art";
import { assetUrl } from "@/config/assets";
import { FOOTER_ITEMS, SITE } from "@/config/site";
import { CopyrightYear } from "./copyright-year";
import { DottedWordmark } from "./dotted-wordmark";

// Hanya cadangan sebelum hidrasi, tahun aktif dihitung di browser.
const FALLBACK_YEAR = new Date().getFullYear();

const COLUMN_TITLE =
  "mb-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-on-dark";

export function SiteFooter() {
  return (
    <footer className="bg-black pt-[84px] text-white">
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 border-b border-ink-deep pb-16 md:flex-row md:items-end">
          <h2 className="display-2 max-w-[560px]">
            Pernah mengurus layanan publik? Ceritakan biayanya.
          </h2>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <LazyProtectedImage
              src={ART.stickerScale}
              width={104}
              height={104}
              className="hidden rotate-3 md:block"
            />
            <ButtonLink href="/lapor" variant="white">
              Laporkan pengalamanmu
              <ArrowRight size={12} />
            </ButtonLink>
          </div>
        </div>

        <div className="grid gap-8 pb-12 pt-14 md:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="mb-2.5 text-[17px] font-semibold">{SITE.name}</div>
            <p className="max-w-[280px] text-body-sm leading-[1.6] text-on-dark">
              {SITE.tagline}. Karya untuk Web Application Competition{" "}
              {SITE.event}.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <LazyProtectedImage
                src={assetUrl("/brand/pemula-coding.webp")}
                label="Logo Tim Pemula Coding"
                width={96}
                height={96}
                className="rounded-xl"
              />
              <p className="text-body-sm leading-[1.5] text-on-dark">
                Dibuat oleh
                <br />
                <span className="font-medium text-on-dark-strong">
                  {SITE.team}
                </span>
              </p>
            </div>
            {SITE.contactEmail ? (
              <a
                href={`mailto:${SITE.contactEmail}`}
                className="mt-4 inline-flex min-h-11 items-center text-sm text-on-dark-strong transition-colors duration-150 hover:text-white md:min-h-0 md:py-1"
              >
                {SITE.contactEmail}
              </a>
            ) : null}
          </div>
          <div>
            <div className={COLUMN_TITLE}>Halaman</div>
            <ul className="flex flex-col md:gap-[9px]">
              {FOOTER_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 items-center text-sm text-on-dark-strong transition-colors duration-150 hover:text-white md:min-h-0 md:py-1"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="pb-9 pt-4 text-xs text-on-dark">
          &copy; <CopyrightYear fallbackYear={FALLBACK_YEAR} />{" "}
          <span className="font-medium text-on-dark-strong">{SITE.name}</span>
        </p>
      </Container>
      <Container className="select-none overflow-hidden pb-[18px]">
        <DottedWordmark />
      </Container>
    </footer>
  );
}
