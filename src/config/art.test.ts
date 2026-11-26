import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import { ASSET_VERSION } from "./assets";
import { ART, getServiceArt } from "./art";

const PUBLIC_DIR = join(process.cwd(), "public");

// TODO: ilustrasi tiga layanan kependudukan belum dibuat (lihat
// public/images/README.md). Hapus slug dari daftar ini saat gambarnya dipasang.
const SERVICES_AWAITING_ART = new Set([
  "ktp-el",
  "akta-kelahiran",
  "surat-pindah",
]);

function pathOf(src: string): string {
  return src.split("?")[0] ?? src;
}

function fileOf(src: string): string {
  return join(PUBLIC_DIR, pathOf(src));
}

describe("aset visual", () => {
  it("semua gambar yang dirujuk ada di public/ dan berformat WebP", () => {
    for (const src of Object.values(ART)) {
      expect(src.startsWith("/images/")).toBe(true);
      expect(pathOf(src).endsWith(".webp")).toBe(true);
      expect(src).toContain(`?v=${ASSET_VERSION}`);
      expect(existsSync(fileOf(src)), src).toBe(true);
    }
  });

  it("setiap layanan punya ilustrasi yang berkasnya ada, kecuali yang menunggu", () => {
    for (const service of SERVICES) {
      const src = getServiceArt(service.slug);
      if (SERVICES_AWAITING_ART.has(service.slug)) {
        expect(src, service.slug).toBeUndefined();
        continue;
      }
      expect(src, service.slug).toBeDefined();
      expect(existsSync(fileOf(src ?? "")), service.slug).toBe(true);
    }
  });

  it("slug yang tidak dikenal tidak menghasilkan ilustrasi", () => {
    expect(getServiceArt("tidak-ada")).toBeUndefined();
    expect(getServiceArt("constructor")).toBeUndefined();
  });
});
