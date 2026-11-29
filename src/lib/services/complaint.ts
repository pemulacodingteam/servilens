import { z } from "zod";
import {
  COMPLAINT_CHANNELS,
  SERVICE_COMPLAINT_CHANNELS,
} from "@/content/complaint-channels";
import { SourceSchema } from "./schema";

// Kanal pengaduan resmi milik instansi atau lembaga pengawas. Servilens tidak
// menjadi kanal pengaduan dan tidak meneruskan laporan ke mana pun, jadi data
// ini hanya rujukan. Setiap kanal wajib punya sumber yang bisa dicek.

export const ContactSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  // Hanya telepon atau tautan https (mis. WhatsApp), karena dirender sebagai
  // tautan.
  href: z
    .string()
    .regex(/^(tel:\+?\d+|https:\/\/wa\.me\/\d+)$/)
    .optional(),
});

export const ComplaintChannelSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  operator: z.string().min(1),
  summary: z.string().min(1),
  url: z.url({ protocol: /^https$/ }),
  contacts: z.array(ContactSchema),
  sources: z.array(SourceSchema).min(1),
});

export type Contact = z.infer<typeof ContactSchema>;
export type ComplaintChannel = z.infer<typeof ComplaintChannelSchema>;

const CHANNELS: readonly ComplaintChannel[] = z
  .array(ComplaintChannelSchema)
  .parse(COMPLAINT_CHANNELS);

// Urutan hasil mengikuti urutan di SERVICE_COMPLAINT_CHANNELS: yang paling
// khusus untuk layanan itu lebih dulu, lembaga pengawas umum belakangan.
export function getComplaintChannels(
  serviceSlug: string,
): readonly ComplaintChannel[] {
  const ids = SERVICE_COMPLAINT_CHANNELS[serviceSlug] ?? [];
  return ids.flatMap((id) => CHANNELS.filter((channel) => channel.id === id));
}

// Sumber unik di seluruh kanal, untuk daftar sumber di bawah panel.
export function collectChannelSources(
  channels: readonly ComplaintChannel[],
): ComplaintChannel["sources"] {
  const seen = new Set<string>();
  return channels
    .flatMap((channel) => channel.sources)
    .filter((source) => {
      const key = source.url ?? source.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
