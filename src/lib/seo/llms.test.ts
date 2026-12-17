import { describe, expect, it } from "vitest";
import { getServices } from "@/lib/services/queries";
import { buildLlmsTxt } from "./llms";

describe("buildLlmsTxt", () => {
  const services = getServices();
  const text = buildLlmsTxt("https://contoh.id/", services);

  it("diawali judul H1 dan kutipan ringkas", () => {
    expect(text.startsWith("# Servilens\n\n> ")).toBe(true);
  });

  it("memuat satu tautan absolut untuk setiap layanan", () => {
    expect(services.length).toBeGreaterThan(0);
    for (const service of services) {
      expect(text).toContain(`(https://contoh.id/layanan/${service.slug})`);
    }
  });

  it("tidak ada garis miring ganda pada alamat", () => {
    expect(text).not.toContain("https://contoh.id//");
  });
});
