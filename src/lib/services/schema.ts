import { z } from "zod";

export const SourceSchema = z.object({
  title: z.string().min(1),
  publisher: z.string().min(1),
  // primer: peraturan atau standar pelayanan resmi. sekunder: media atau ulasan hukum.
  kind: z.enum(["primer", "sekunder"]),
  // Hanya https, karena url dirender sebagai tautan.
  url: z.url({ protocol: /^https$/ }).optional(),
  reviewedOn: z.iso.date(),
});

export const FeeSchema = z.object({
  label: z.string().min(1),
  // Satuan rupiah utuh. Nol berarti tidak dipungut biaya.
  amountIdr: z.number().int().nonnegative(),
  basis: z.string().min(1),
});

export const NoteItemSchema = z.object({
  label: z.string().min(1),
  note: z.string().min(1).optional(),
});

export const ServiceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  scope: z.string().min(1),
  agency: z.string().min(1),
  summary: z.string().min(1),
  validity: z.string().min(1).optional(),
  fees: z.array(FeeSchema).min(1),
  otherCosts: z.array(NoteItemSchema),
  documents: z.array(NoteItemSchema).min(1),
  documentsNote: z.string().min(1).optional(),
  processing: z.object({
    // Null berarti belum ada angka resmi yang bisa dikutip.
    officialDays: z.number().int().positive().nullable(),
    note: z.string().min(1),
  }),
  legalBasis: z.array(z.string().min(1)).min(1),
  sources: z.array(SourceSchema).min(1),
});

export const ServiceListSchema = z
  .array(ServiceSchema)
  .refine(
    (list) => new Set(list.map((item) => item.slug)).size === list.length,
    {
      message: "Slug layanan harus unik",
    },
  );

export type Source = z.infer<typeof SourceSchema>;
export type Fee = z.infer<typeof FeeSchema>;
export type NoteItem = z.infer<typeof NoteItemSchema>;
export type Service = z.infer<typeof ServiceSchema>;
