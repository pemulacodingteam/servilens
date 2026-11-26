import { describe, expect, it } from "vitest";
import {
  DRAFT_TTL_MS,
  EMPTY_VALUES,
  hasAnyValue,
  initialValues,
  parseDraft,
  serializeDraft,
  withService,
  type DraftContext,
  type ReportValues,
} from "./draft";

const OFFICE_A = "11111111-1111-4111-8111-111111111111";
const OFFICE_B = "22222222-2222-4222-8222-222222222222";
const KEY = "33333333-3333-4333-8333-333333333333";
const NOW = Date.parse("2026-11-26T05:00:00Z");

const CONTEXT: DraftContext = {
  services: [
    { slug: "skck", feeLabels: ["Penerbitan SKCK"] },
    { slug: "sim", feeLabels: ["SIM A baru", "SIM C baru"] },
  ],
  officesByService: {
    skck: [{ id: OFFICE_A }],
    sim: [{ id: OFFICE_A }, { id: OFFICE_B }],
  },
  minDate: "2025-11-26",
  maxDate: "2026-11-26",
};

const FULL: ReportValues = {
  serviceSlug: "sim",
  officeId: OFFICE_B,
  feeVariant: "SIM C baru",
  experiencedOn: "2026-11-01",
  paidAmount: "Rp 150.000",
  durationValue: "3",
  durationUnit: "hari",
};

function roundTrip(values: ReportValues, key: string | null = KEY) {
  return parseDraft(serializeDraft(values, key, NOW), CONTEXT, NOW);
}

describe("parseDraft", () => {
  it("memulihkan draf lengkap apa adanya", () => {
    expect(roundTrip(FULL)).toEqual({ values: FULL, submissionKey: KEY });
  });

  it("mengembalikan null untuk kosong, JSON rusak, atau bentuk salah", () => {
    expect(parseDraft(null, CONTEXT, NOW)).toBeNull();
    expect(parseDraft("{rusak", CONTEXT, NOW)).toBeNull();
    expect(parseDraft("[]", CONTEXT, NOW)).toBeNull();
    expect(parseDraft('{"version":2}', CONTEXT, NOW)).toBeNull();
    expect(
      parseDraft('{"version":1,"savedAt":"kemarin","values":{}}', CONTEXT, NOW),
    ).toBeNull();
  });

  it("membuang draf yang lebih tua dari batas simpan", () => {
    const old = serializeDraft(FULL, KEY, NOW - DRAFT_TTL_MS - 1);
    expect(parseDraft(old, CONTEXT, NOW)).toBeNull();
    const fresh = serializeDraft(FULL, KEY, NOW - DRAFT_TTL_MS + 1000);
    expect(parseDraft(fresh, CONTEXT, NOW)).not.toBeNull();
  });

  it("mengosongkan layanan yang sudah tidak ada beserta turunannya", () => {
    const restored = roundTrip({ ...FULL, serviceSlug: "paspor" });
    expect(restored?.values.serviceSlug).toBe("");
    expect(restored?.values.officeId).toBe("");
    expect(restored?.values.feeVariant).toBe("");
    expect(restored?.values.paidAmount).toBe("Rp 150.000");
  });

  it("mengosongkan kantor yang tidak melayani layanan itu", () => {
    const restored = roundTrip({
      ...FULL,
      serviceSlug: "skck",
      feeVariant: "",
    });
    expect(restored?.values.officeId).toBe("");
  });

  it("mengosongkan jenis biaya yang bukan milik layanan", () => {
    const restored = roundTrip({ ...FULL, feeVariant: "Penerbitan SKCK" });
    expect(restored?.values.feeVariant).toBe("");
  });

  it("menolak tanggal di luar rentang atau berformat salah", () => {
    for (const experiencedOn of ["2024-01-01", "2027-01-01", "1 Nov 2026"]) {
      const restored = roundTrip({ ...FULL, experiencedOn });
      expect(restored?.values.experiencedOn).toBe("");
    }
  });

  it("menolak biaya dan lama proses yang berisi karakter asing", () => {
    const restored = roundTrip({
      ...FULL,
      paidAmount: "<script>",
      durationValue: "3 jam",
    });
    expect(restored?.values.paidAmount).toBe("");
    expect(restored?.values.durationValue).toBe("");
  });

  it("memakai satuan bawaan bila satuan tersimpan tidak dikenal", () => {
    const restored = roundTrip({ ...FULL, durationUnit: "toString" });
    expect(restored?.values.durationUnit).toBe("jam");
  });

  it("membuang kunci pengiriman yang bukan UUID", () => {
    expect(roundTrip(FULL, "bukan-uuid")?.submissionKey).toBeNull();
    expect(roundTrip(FULL, null)?.submissionKey).toBeNull();
  });

  it("mengembalikan null bila setelah dibersihkan tidak ada isian tersisa", () => {
    const onlyBad = {
      ...EMPTY_VALUES,
      serviceSlug: "paspor",
      officeId: OFFICE_A,
    };
    expect(roundTrip(onlyBad)).toBeNull();
  });
});

describe("withService", () => {
  it("mengosongkan kantor dan jenis biaya saat layanan diganti", () => {
    const next = withService(FULL, "skck", CONTEXT.services);
    expect(next.serviceSlug).toBe("skck");
    expect(next.officeId).toBe("");
    expect(next.experiencedOn).toBe(FULL.experiencedOn);
  });

  it("langsung memilih jenis biaya bila layanan hanya punya satu", () => {
    expect(withService(EMPTY_VALUES, "skck", CONTEXT.services).feeVariant).toBe(
      "Penerbitan SKCK",
    );
    expect(withService(EMPTY_VALUES, "sim", CONTEXT.services).feeVariant).toBe(
      "",
    );
  });

  it("menolak slug tak dikenal", () => {
    expect(withService(FULL, "paspor", CONTEXT.services).serviceSlug).toBe("");
  });
});

describe("initialValues dan hasAnyValue", () => {
  it("awal kosong tidak dianggap draf", () => {
    expect(hasAnyValue(initialValues("", CONTEXT.services))).toBe(false);
  });

  it("layanan dari alamat (?layanan=) dianggap sudah terisi", () => {
    expect(hasAnyValue(initialValues("sim", CONTEXT.services))).toBe(true);
  });
});
