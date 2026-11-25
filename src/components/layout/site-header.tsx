import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";
import { Container } from "@/components/ui/container";
import { APP_ENTRY, NAV_ITEMS, SITE } from "@/config/site";
import { HomeLink } from "./home-link";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-white">
      <Container className="relative flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-9">
          <HomeLink
            aria-label={`${SITE.name}, beranda`}
            className="inline-flex items-center gap-2 text-base font-semibold tracking-[-0.02em]"
          >
            <BrandMark size={28} />
            <span>{SITE.name}</span>
          </HomeLink>
          <nav aria-label="Navigasi utama" className="max-md:hidden">
            <ul className="flex items-center gap-6">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-nav transition-colors duration-150 hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={APP_ENTRY.href}
            className="inline-flex min-h-11 items-center rounded-control border border-black bg-black px-4 text-sm font-semibold text-white transition-opacity duration-150 [-webkit-tap-highlight-color:transparent] hover:opacity-90 active:opacity-75 max-md:hidden"
          >
            {APP_ENTRY.label}
          </Link>
          <MobileMenu items={NAV_ITEMS} entry={APP_ENTRY} />
        </div>
      </Container>
    </header>
  );
}
