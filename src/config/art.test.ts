import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import { ASSET_VERSION } from "./assets";
import { ART, getServiceArt } from "./art";

const PUBLIC_DIR = join(process.cwd(), "public");
const MAX_ART_BYTES = 60 * 1024;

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

  it("setiap layanan punya ikon yang berkasnya ada dan dalam anggaran ukuran", () => {
    for (const service of SERVICES) {
      const src = getServiceArt(service.slug);
      expect(src, service.slug).toBeDefined();
      expect(src, service.slug).toContain(`?v=${ASSET_VERSION}`);
      expect(existsSync(fileOf(src ?? "")), service.slug).toBe(true);
      const { size } = statSync(fileOf(src ?? ""));
      expect(size, service.slug).toBeLessThanOrEqual(MAX_ART_BYTES);
    }
  });

  it("slug yang tidak dikenal tidak menghasilkan ilustrasi", () => {
    expect(getServiceArt("tidak-ada")).toBeUndefined();
    expect(getServiceArt("constructor")).toBeUndefined();
  });
});
