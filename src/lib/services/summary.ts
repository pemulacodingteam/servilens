import type { Service } from "./schema";

export type CatalogSummary = {
  serviceCount: number;
  freeServiceCount: number;
  highestFee: { amountIdr: number; label: string; serviceSlug: string } | null;
  firstFreeServiceSlug: string | null;
  sourceCount: number;
};

export function summarizeCatalog(services: readonly Service[]): CatalogSummary {
  let highestFee: CatalogSummary["highestFee"] = null;
  let freeServiceCount = 0;
  let firstFreeServiceSlug: string | null = null;
  let sourceCount = 0;

  for (const service of services) {
    sourceCount += service.sources.length;

    if (service.fees.every((fee) => fee.amountIdr === 0)) {
      freeServiceCount += 1;
      firstFreeServiceSlug ??= service.slug;
    }

    for (const fee of service.fees) {
      if (highestFee === null || fee.amountIdr > highestFee.amountIdr) {
        highestFee = {
          amountIdr: fee.amountIdr,
          label: `${service.name}, ${fee.label}`,
          serviceSlug: service.slug,
        };
      }
    }
  }

  return {
    serviceCount: services.length,
    freeServiceCount,
    highestFee,
    firstFreeServiceSlug,
    sourceCount,
  };
}
