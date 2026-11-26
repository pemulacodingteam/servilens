import { APP_NAV } from "@/config/app-nav";

export type NavMatch = "page" | "section" | null;

export function matchNav(pathname: string, href: string): NavMatch {
  if (pathname === href) return "page";
  if (href !== "/" && pathname.startsWith(`${href}/`)) return "section";
  return null;
}

export function toAriaCurrent(match: NavMatch): "page" | "true" | undefined {
  if (match === "page") return "page";
  if (match === "section") return "true";
  return undefined;
}

// Judul bilah atas mengikuti bagian aktif terpanjang, misalnya
// /layanan/skck memakai judul "Layanan". Varian "short" memakai label ringkas
// bilah bawah, untuk bilah atas HP yang sempit.
export function getSectionTitle(
  pathname: string,
  variant: "full" | "short" = "full",
): string {
  let best: { href: string; label: string } | null = null;

  for (const item of APP_NAV) {
    if (item.status !== "ready") continue;
    if (matchNav(pathname, item.href) === null) continue;
    if (best === null || item.href.length > best.href.length) {
      best = {
        href: item.href,
        label: variant === "short" ? item.shortLabel : item.label,
      };
    }
  }

  return best?.label ?? "Servilens";
}

// Tombol kembali hanya untuk halaman detail, menuju daftar induknya. Halaman
// bagian utama tidak punya tombol kembali supaya warga tidak terlempar ke
// beranda situs di tengah memakai aplikasi.
export function getBackTarget(
  pathname: string,
): { href: string; label: string } | null {
  const [section, child] = pathname.split("/").filter(Boolean);
  if (section === undefined || child === undefined) return null;

  const parent = APP_NAV.find(
    (item) => item.status === "ready" && item.href === `/${section}`,
  );
  return parent ? { href: `/${section}`, label: parent.label } : null;
}
