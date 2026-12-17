import { describe, expect, it } from "vitest";
import {
  COMPLAINT_CHANNELS,
  SERVICE_COMPLAINT_CHANNELS,
} from "@/content/complaint-channels";
import { SERVICES } from "@/content/services";
import {
  collectChannelSources,
  ComplaintChannelSchema,
  getComplaintChannels,
} from "./complaint";

const POLICE_SERVICE = /polri|kepolisian/i;
const CIVIL_REGISTRY_SERVICE = /kependudukan/i;

const digits = (value: string) => value.replace(/\D/g, "");

describe("data kanal pengaduan", () => {
  it("setiap kanal lolos skema dan punya id unik", () => {
    for (const channel of COMPLAINT_CHANNELS) {
      expect(
        ComplaintChannelSchema.safeParse(channel).success,
        channel.id,
      ).toBe(true);
    }
    const ids = COMPLAINT_CHANNELS.map((channel) => channel.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("alamat kanal hanya ke situs pemerintah yang sudah dikenal (go.id), bukan tiruan", () => {
    // Pencarian web memunculkan situs tiruan berlogo Polri (mis. domain
    // .life atau .com). Daftar ini sengaja diubah manual, bukan otomatis:
    // menambah domain berarti sudah dicek sebagai situs resmi.
    const OFFICIAL_HOSTS = new Set([
      "dumas.polri.go.id",
      "kemendagri.lapor.go.id",
      "www.lapor.go.id",
      "ombudsman.go.id",
    ]);
    for (const channel of COMPLAINT_CHANNELS) {
      const { protocol, hostname } = new URL(channel.url);
      expect(protocol, channel.id).toBe("https:");
      expect(hostname, channel.id).toMatch(/(^|\.)go\.id$/);
      expect(OFFICIAL_HOSTS.has(hostname), `${channel.id} ${hostname}`).toBe(
        true,
      );
    }
  });

  it("setiap kanal punya sumber https yang bisa dicek beserta tanggal tinjau", () => {
    for (const channel of COMPLAINT_CHANNELS) {
      expect(channel.sources.length, channel.id).toBeGreaterThan(0);
      for (const source of channel.sources) {
        expect(source.url, `${channel.id} ${source.title}`).toMatch(
          /^https:\/\//,
        );
        expect(source.reviewedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("judul sumber unik dalam satu kanal (dipakai sebagai key daftar)", () => {
    for (const channel of COMPLAINT_CHANNELS) {
      const titles = channel.sources.map((source) => source.title);
      expect(new Set(titles).size, channel.id).toBe(titles.length);
    }
  });

  it("nomor telepon dan WhatsApp cocok dengan nilai yang ditampilkan", () => {
    for (const channel of COMPLAINT_CHANNELS) {
      for (const contact of channel.contacts) {
        if (!contact.href) continue;
        const label = `${channel.id} ${contact.label}`;
        if (contact.href.startsWith("tel:")) {
          expect(contact.href, label).toBe(`tel:${digits(contact.value)}`);
        } else {
          // wa.me memakai kode negara 62 tanpa nol di depan.
          expect(contact.href, label).toBe(
            `https://wa.me/62${digits(contact.value).replace(/^0/, "")}`,
          );
        }
      }
    }
  });

  it("label kontak unik dalam satu kanal (dipakai sebagai key)", () => {
    for (const channel of COMPLAINT_CHANNELS) {
      const labels = channel.contacts.map((contact) => contact.label);
      expect(new Set(labels).size, channel.id).toBe(labels.length);
    }
  });
});

describe("pemetaan kanal ke layanan", () => {
  it("setiap layanan punya kanal dan setiap id yang dirujuk ada", () => {
    const known = new Set(COMPLAINT_CHANNELS.map((channel) => channel.id));
    for (const service of SERVICES) {
      const ids = SERVICE_COMPLAINT_CHANNELS[service.slug] ?? [];
      expect(ids.length, service.slug).toBeGreaterThanOrEqual(2);
      expect(new Set(ids).size, service.slug).toBe(ids.length);
      for (const id of ids)
        expect(known.has(id), `${service.slug} ${id}`).toBe(true);
    }
  });

  it("tidak memetakan slug yang bukan layanan", () => {
    const slugs = new Set(SERVICES.map((service) => service.slug));
    for (const slug of Object.keys(SERVICE_COMPLAINT_CHANNELS)) {
      expect(slugs.has(slug), slug).toBe(true);
    }
  });

  it("memberi kanal instansi yang tepat: Polri untuk SIM dan SKCK, Dukcapil untuk kependudukan", () => {
    for (const service of SERVICES) {
      const ids = SERVICE_COMPLAINT_CHANNELS[service.slug] ?? [];
      if (POLICE_SERVICE.test(service.agency)) {
        expect(ids, service.slug).toContain("dumas-polri");
        expect(ids, service.slug).not.toContain("halo-dukcapil");
      } else if (CIVIL_REGISTRY_SERVICE.test(service.agency)) {
        expect(ids, service.slug).toContain("halo-dukcapil");
        expect(ids, service.slug).not.toContain("dumas-polri");
      } else {
        throw new Error(`Instansi belum dikenali untuk ${service.slug}`);
      }
    }
  });

  it("menaruh kanal instansi lebih dulu dan lembaga pengawas terakhir", () => {
    for (const service of SERVICES) {
      const ids = SERVICE_COMPLAINT_CHANNELS[service.slug] ?? [];
      expect(ids[0], service.slug).not.toBe("sp4n-lapor");
      expect(ids.at(-1), service.slug).toBe("ombudsman");
    }
  });
});

describe("getComplaintChannels", () => {
  it("mengembalikan kanal sesuai urutan pemetaan", () => {
    expect(getComplaintChannels("skck").map((channel) => channel.id)).toEqual(
      SERVICE_COMPLAINT_CHANNELS["skck"],
    );
  });

  it("mengembalikan daftar kosong untuk layanan yang tidak dikenal", () => {
    expect(getComplaintChannels("layanan-hantu")).toEqual([]);
  });
});

describe("collectChannelSources", () => {
  it("membuang sumber ganda berdasarkan url", () => {
    const [first] = COMPLAINT_CHANNELS;
    expect(first).toBeDefined();
    if (!first) return;
    const sources = collectChannelSources([first, first]);
    expect(sources).toHaveLength(first.sources.length);
  });

  it("menggabungkan sumber dari beberapa kanal", () => {
    const channels = getComplaintChannels("ktp-el");
    const total = channels.reduce(
      (sum, channel) => sum + channel.sources.length,
      0,
    );
    expect(collectChannelSources(channels)).toHaveLength(total);
  });
});
