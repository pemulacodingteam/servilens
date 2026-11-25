import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import { getOfficialFeeIdr, getServiceBySlug, getServices } from "./queries";
import { ServiceListSchema, ServiceSchema } from "./schema";

const validService = SERVICES[0];

describe("data layanan", () => {
  it("lolos skema dan memuat enam layanan dengan urutan tetap", () => {
    expect(SERVICES.map((service) => service.slug)).toEqual([
      "perpanjangan-sim",
      "kartu-keluarga",
      "skck",
      "ktp-el",
      "akta-kelahiran",
      "surat-pindah",
    ]);
  });

  it("memberi setiap layanan jenis biaya dengan label unik", () => {
    for (const service of SERVICES) {
      const labels = service.fees.map((fee) => fee.label);
      expect(new Set(labels).size, service.slug).toBe(labels.length);
    }
  });

  it("setiap layanan punya sumber berlabel dan bertanggal", () => {
    for (const service of SERVICES) {
      expect(service.sources.length).toBeGreaterThan(0);
      for (const source of service.sources) {
        expect(source.reviewedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("mencatat tarif PNBP sesuai lampiran PP 76/2020", () => {
    const sim = getServiceBySlug("perpanjangan-sim");
    expect(sim?.fees.map((fee) => [fee.label, fee.amountIdr])).toEqual([
      ["SIM A", 80000],
      ["SIM C", 75000],
    ]);
    expect(getServiceBySlug("skck")?.fees[0]?.amountIdr).toBe(30000);
    expect(getServiceBySlug("kartu-keluarga")?.fees[0]?.amountIdr).toBe(0);
  });

  it("mencatat dokumen kependudukan tanpa tarif resmi", () => {
    const slugs = [
      "kartu-keluarga",
      "ktp-el",
      "akta-kelahiran",
      "surat-pindah",
    ];
    for (const slug of slugs) {
      const fees = getServiceBySlug(slug)?.fees ?? [];
      expect(fees.length, slug).toBeGreaterThan(0);
      expect(
        fees.every((fee) => fee.amountIdr === 0),
        slug,
      ).toBe(true);
    }
  });

  it("memisahkan denda keterlambatan akta dari tarif penerbitan", () => {
    const akta = getServiceBySlug("akta-kelahiran");
    expect(akta?.fees.map((fee) => fee.label)).toEqual([
      "Penerbitan akta kelahiran",
    ]);
    expect(akta?.otherCosts.map((cost) => cost.label)).toEqual([
      "Denda administratif keterlambatan pelaporan",
    ]);
  });
});

describe("ServiceSchema", () => {
  it("menolak slug yang bukan huruf kecil dan strip", () => {
    expect(
      ServiceSchema.safeParse({ ...validService, slug: "SIM Baru" }).success,
    ).toBe(false);
  });

  it("menolak biaya negatif atau pecahan", () => {
    const fee = { ...validService.fees[0], amountIdr: -1 };
    expect(
      ServiceSchema.safeParse({ ...validService, fees: [fee] }).success,
    ).toBe(false);
    const fraction = { ...validService.fees[0], amountIdr: 100.5 };
    expect(
      ServiceSchema.safeParse({ ...validService, fees: [fraction] }).success,
    ).toBe(false);
  });

  it("menolak url sumber selain https", () => {
    const source = {
      ...validService.sources[0],
      url: "http://contoh.go.id/aturan",
    };
    expect(
      ServiceSchema.safeParse({ ...validService, sources: [source] }).success,
    ).toBe(false);
  });

  it("menolak tanggal tinjau yang bukan tanggal ISO", () => {
    const source = { ...validService.sources[0], reviewedOn: "24/11/2026" };
    expect(
      ServiceSchema.safeParse({ ...validService, sources: [source] }).success,
    ).toBe(false);
  });

  it("menolak layanan tanpa dokumen atau tanpa sumber", () => {
    expect(
      ServiceSchema.safeParse({ ...validService, documents: [] }).success,
    ).toBe(false);
    expect(
      ServiceSchema.safeParse({ ...validService, sources: [] }).success,
    ).toBe(false);
  });
});

describe("ServiceListSchema", () => {
  it("menolak slug ganda", () => {
    expect(
      ServiceListSchema.safeParse([validService, validService]).success,
    ).toBe(false);
  });
});

describe("queries", () => {
  it("mengembalikan layanan menurut slug dan undefined bila tidak ada", () => {
    expect(getServiceBySlug("skck")?.name).toBe("SKCK");
    expect(getServiceBySlug("tidak-ada")).toBeUndefined();
    expect(getServices()).toHaveLength(SERVICES.length);
  });
});

describe("getOfficialFeeIdr", () => {
  it("mengembalikan tarif resmi per jenis biaya dan null bila tidak ada", () => {
    expect(getOfficialFeeIdr("perpanjangan-sim", "SIM C")).toBe(75000);
    expect(getOfficialFeeIdr("kartu-keluarga", "Penerbitan KK")).toBe(0);
    expect(getOfficialFeeIdr("ktp-el", "Penerbitan KTP-el")).toBe(0);
    expect(getOfficialFeeIdr("skck", "SIM A")).toBeNull();
    expect(getOfficialFeeIdr("tidak-ada", "x")).toBeNull();
  });
});
