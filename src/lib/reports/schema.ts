import { z } from "zod";
import { SERVICES } from "@/content/services";
import {
  MAX_DURATION_MINUTES,
  MAX_PAID_IDR,
  MAX_REPORT_AGE_DAYS,
} from "./constants";
import { daysBetween } from "./dates";

export const FIELD_MESSAGES = {
  serviceSlug: "Pilih layanan.",
  officeId: "Pilih kantor.",
  feeVariant: "Pilih jenis biaya.",
  paidAmountIdr: "Isi biaya dengan angka rupiah, mulai dari 0.",
  durationMinutes: "Isi lama proses dengan angka lebih dari 0.",
  experiencedOn: "Pilih tanggal mengurus dalam 365 hari terakhir.",
  submissionKey: "Sesi form tidak valid. Muat ulang halaman.",
} as const;

export type ReportField = keyof typeof FIELD_MESSAGES;

// "today" diberikan dari luar supaya aturan tanggal bisa diuji.
export function createReportInputSchema(todayIso: string) {
  return z
    .object({
      serviceSlug: z.string().min(1).max(60),
      officeId: z.uuid(),
      feeVariant: z.string().min(1).max(60),
      paidAmountIdr: z.number().int().min(0).max(MAX_PAID_IDR),
      durationMinutes: z.number().int().min(1).max(MAX_DURATION_MINUTES),
      experiencedOn: z.iso.date(),
      submissionKey: z.uuid(),
    })
    .superRefine((input, ctx) => {
      const service = SERVICES.find((item) => item.slug === input.serviceSlug);
      if (!service) {
        ctx.addIssue({
          code: "custom",
          path: ["serviceSlug"],
          message: FIELD_MESSAGES.serviceSlug,
        });
      } else if (!service.fees.some((fee) => fee.label === input.feeVariant)) {
        ctx.addIssue({
          code: "custom",
          path: ["feeVariant"],
          message: FIELD_MESSAGES.feeVariant,
        });
      }

      const age = daysBetween(input.experiencedOn, todayIso);
      if (age < 0 || age > MAX_REPORT_AGE_DAYS) {
        ctx.addIssue({
          code: "custom",
          path: ["experiencedOn"],
          message: FIELD_MESSAGES.experiencedOn,
        });
      }
    });
}

export type ReportInput = z.infer<ReturnType<typeof createReportInputSchema>>;

export function toFieldErrors(
  error: z.ZodError,
): Partial<Record<ReportField, string>> {
  const errors: Partial<Record<ReportField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && key in FIELD_MESSAGES) {
      errors[key as ReportField] = FIELD_MESSAGES[key as ReportField];
    }
  }
  return errors;
}
