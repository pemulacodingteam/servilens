import { formatFeeRange } from "@/lib/format";
import type { Service } from "./schema";

// Bentuk ringkas untuk daftar layanan. Hanya memuat yang tampil di kartu,
// supaya data lengkap (dokumen, sumber) tidak ikut dikirim ke browser.
export type ServiceListItem = {
  slug: string;
  name: string;
  scope: string;
  agency: string;
  feeLabel: string;
  documentCount: number;
};

export function toListItem(service: Service): ServiceListItem {
  return {
    slug: service.slug,
    name: service.name,
    scope: service.scope,
    agency: service.agency,
    feeLabel: formatFeeRange(service.fees.map((fee) => fee.amountIdr)),
    documentCount: service.documents.length,
  };
}

function normalize(text: string): string {
  return text.toLocaleLowerCase("id-ID").replace(/\s+/g, " ").trim();
}

// Setiap kata yang diketik harus ada di nama, cakupan, atau instansi.
export function filterServiceItems(
  items: readonly ServiceListItem[],
  query: string,
): ServiceListItem[] {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return [...items];

  return items.filter((item) => {
    const haystack = normalize(`${item.name} ${item.scope} ${item.agency}`);
    return words.every((word) => haystack.includes(word));
  });
}
