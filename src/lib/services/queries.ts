import { SERVICES } from "@/content/services";
import type { Service } from "./schema";

export function getServices(): readonly Service[] {
  return SERVICES;
}

export function getLatestReviewDate(): string | null {
  const dates = SERVICES.flatMap((service) =>
    service.sources.map((source) => source.reviewedOn),
  );
  return dates.length === 0 ? null : dates.reduce((a, b) => (a > b ? a : b));
}

export function getOfficialFeeIdr(
  serviceSlug: string,
  feeVariant: string,
): number | null {
  const fee = getServiceBySlug(serviceSlug)?.fees.find(
    (item) => item.label === feeVariant,
  );
  return fee?.amountIdr ?? null;
}

export function getServiceBySlug(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug);
}
