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
// /layanan/skck memakai judul "Layanan".
export function getSectionTitle(pathname: string): string {
  let best: { href: string; label: string } | null = null;

  for (const item of APP_NAV) {
    if (item.status !== "ready") continue;
    if (matchNav(pathname, item.href) === null) continue;
    if (best === null || item.href.length > best.href.length) {
      best = { href: item.href, label: item.label };
    }
  }

  return best?.label ?? "Servilens";
}

export function getBackTarget(pathname: string): {
  href: string;
  label: string;
} {
  const [section, child] = pathname.split("/").filter(Boolean);
  if (section === undefined || child === undefined) {
    return { href: "/", label: "Beranda" };
  }

  const parent = APP_NAV.find(
    (item) => item.status === "ready" && item.href === `/${section}`,
  );
  return { href: `/${section}`, label: parent?.label ?? "Beranda" };
}
