import { isDurationUnit } from "./form-data";

// Draf form lapor disimpan di perangkat pengguna supaya isian tidak hilang saat
// halaman dimuat ulang, tab berpindah, atau pengguna berpindah ke menu lain.
// Berkas ini murni (tanpa akses browser) sehingga mudah diuji. Akses
// localStorage ada di draft-storage.ts.

export const DRAFT_STORAGE_KEY = "servilens:lapor-draft:v1";
export const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type ReportValues = {
  serviceSlug: string;
  officeId: string;
  feeVariant: string;
  experiencedOn: string;
  paidAmount: string;
  durationValue: string;
  durationUnit: string;
};

export const EMPTY_VALUES: ReportValues = {
  serviceSlug: "",
  officeId: "",
  feeVariant: "",
  experiencedOn: "",
  paidAmount: "",
  durationValue: "",
  durationUnit: "jam",
};

export type DraftContext = {
  services: readonly { slug: string; feeLabels: readonly string[] }[];
  officesByService: Readonly<Record<string, readonly { id: string }[]>>;
  minDate: string;
  maxDate: string;
};

export type RestoredDraft = {
  values: ReportValues;
  submissionKey: string | null;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Sama dengan yang diterima parseRupiah: angka, titik, spasi, dan awalan "Rp".
const PAID_CHARS = /^[0-9.\sRrPp]*$/;
const DURATION_DIGITS = /^\d*$/;
const MAX_PAID_LENGTH = 16;
const MAX_DURATION_LENGTH = 6;

export function hasAnyValue(values: ReportValues): boolean {
  return (
    values.serviceSlug !== "" ||
    values.officeId !== "" ||
    values.feeVariant !== "" ||
    values.experiencedOn !== "" ||
    values.paidAmount !== "" ||
    values.durationValue !== ""
  );
}

// Mengganti layanan mengosongkan kantor dan jenis biaya karena keduanya
// bergantung pada layanan. Layanan dengan satu jenis biaya langsung terpilih.
export function withService(
  values: ReportValues,
  serviceSlug: string,
  services: DraftContext["services"],
): ReportValues {
  const service = services.find((item) => item.slug === serviceSlug);
  const onlyFee = service?.feeLabels.length === 1 ? service.feeLabels[0] : "";
  return {
    ...values,
    serviceSlug: service ? serviceSlug : "",
    officeId: "",
    feeVariant: onlyFee ?? "",
  };
}

export function initialValues(
  initialServiceSlug: string,
  services: DraftContext["services"],
): ReportValues {
  return withService(EMPTY_VALUES, initialServiceSlug, services);
}

export function serializeDraft(
  values: ReportValues,
  submissionKey: string | null,
  now: number,
): string {
  return JSON.stringify({ version: 1, savedAt: now, submissionKey, values });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, maxLength: number): string {
  return typeof value === "string" && value.length <= maxLength ? value : "";
}

// Isi penyimpanan dianggap tidak tepercaya: bisa diubah pengguna, berasal dari
// versi aplikasi lain, atau menunjuk layanan dan kantor yang sudah tidak ada.
// Nilai yang tidak lolos dikosongkan satu per satu, bukan membuang seluruh draf.
export function parseDraft(
  raw: string | null,
  context: DraftContext,
  now: number,
): RestoredDraft | null {
  if (raw === null) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== 1) return null;
  if (typeof data.savedAt !== "number" || !Number.isFinite(data.savedAt)) {
    return null;
  }
  if (now - data.savedAt > DRAFT_TTL_MS) return null;
  if (!isRecord(data.values)) return null;

  const stored = data.values;
  const service = context.services.find(
    (item) => item.slug === text(stored.serviceSlug, 60),
  );
  const serviceSlug = service?.slug ?? "";

  const officeId = text(stored.officeId, 40);
  const officeKnown = (context.officesByService[serviceSlug] ?? []).some(
    (office) => office.id === officeId,
  );

  const feeVariant = text(stored.feeVariant, 60);
  const feeKnown = service?.feeLabels.includes(feeVariant) ?? false;

  const date = text(stored.experiencedOn, 10);
  const dateOk =
    ISO_DATE.test(date) && date >= context.minDate && date <= context.maxDate;

  const paid = text(stored.paidAmount, MAX_PAID_LENGTH);
  const duration = text(stored.durationValue, MAX_DURATION_LENGTH);
  const unit = text(stored.durationUnit, 10);

  const values: ReportValues = {
    serviceSlug,
    officeId: officeKnown ? officeId : "",
    feeVariant: feeKnown ? feeVariant : "",
    experiencedOn: dateOk ? date : "",
    paidAmount: PAID_CHARS.test(paid) ? paid : "",
    durationValue: DURATION_DIGITS.test(duration) ? duration : "",
    durationUnit: isDurationUnit(unit) ? unit : EMPTY_VALUES.durationUnit,
  };
  if (!hasAnyValue(values)) return null;

  const key = typeof data.submissionKey === "string" ? data.submissionKey : "";
  return { values, submissionKey: UUID.test(key) ? key : null };
}
