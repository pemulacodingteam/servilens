// Alamat yang dibagikan: tanpa query dan fragmen supaya tautan bersih dan
// tidak membawa parameter yang tidak perlu. Hanya http atau https.
export function buildShareUrl(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  url.search = "";
  url.hash = "";
  return url.toString();
}
