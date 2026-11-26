const MINUTES_PER_UNIT = { menit: 1, jam: 60, hari: 1440 } as const;

type DurationUnit = keyof typeof MINUTES_PER_UNIT;

export function isDurationUnit(value: string): value is DurationUnit {
  return Object.hasOwn(MINUTES_PER_UNIT, value);
}

// Menerima "80000", "80.000", atau "Rp 80.000". Koma ditolak karena bisa
// berarti desimal atau pemisah ribuan.
export function parseRupiah(raw: string): number {
  const cleaned = raw
    .trim()
    .replace(/^rp\.?\s*/i, "")
    .replace(/[.\s]/g, "");
  return /^\d{1,9}$/.test(cleaned) ? Number(cleaned) : Number.NaN;
}

export function toMinutes(rawValue: string, rawUnit: string): number {
  const value = rawValue.trim();
  if (!/^\d{1,6}$/.test(value) || !isDurationUnit(rawUnit)) return Number.NaN;
  return Number(value) * MINUTES_PER_UNIT[rawUnit];
}

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

// Hanya menerjemahkan isian ke bentuk yang bisa divalidasi. Aturan ada di skema.
export function formDataToReportInput(formData: FormData) {
  return {
    serviceSlug: field(formData, "serviceSlug"),
    officeId: field(formData, "officeId"),
    feeVariant: field(formData, "feeVariant"),
    paidAmountIdr: parseRupiah(field(formData, "paidAmount")),
    durationMinutes: toMinutes(
      field(formData, "durationValue"),
      field(formData, "durationUnit"),
    ),
    experiencedOn: field(formData, "experiencedOn"),
    submissionKey: field(formData, "submissionKey"),
  };
}

export function readTurnstileToken(formData: FormData): string {
  return field(formData, "turnstileToken");
}
