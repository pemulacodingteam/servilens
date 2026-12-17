import { buildLlmsTxt } from "@/lib/seo/llms";
import { getServices } from "@/lib/services/queries";
import { getSiteUrl } from "@/lib/site-url";

// Dibaca saat permintaan supaya alamat situs mengikuti variabel di Worker,
// sama seperti robots.txt dan sitemap.xml.
export const dynamic = "force-dynamic";

export function GET() {
  return new Response(buildLlmsTxt(getSiteUrl(), getServices()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
