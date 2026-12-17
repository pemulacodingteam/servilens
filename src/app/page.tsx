import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Problem } from "@/components/home/problem";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { JsonLd } from "@/components/seo/json-ld";
import { buildHomeJsonLd } from "@/lib/seo/structured-data";
import { getSiteUrl } from "@/lib/site-url";

export default function HomePage() {
  return (
    <>
      <SkipLink />
      <JsonLd data={buildHomeJsonLd(getSiteUrl())} />
      <AnnouncementBar />
      <SiteHeader />
      <main id="konten-utama" tabIndex={-1} className="outline-none">
        <Hero />
        <Problem />
        <HowItWorks />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
