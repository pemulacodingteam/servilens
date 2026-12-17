import { describe, expect, it } from "vitest";
import { SITE } from "@/config/site";
import { buildHomeJsonLd } from "./structured-data";

type Node = Record<string, unknown>;

describe("buildHomeJsonLd", () => {
  const data = buildHomeJsonLd("https://contoh.id/");
  const graph = data["@graph"] as Node[];
  const organization = graph.find((n) => n["@type"] === "Organization");
  const website = graph.find((n) => n["@type"] === "WebSite");

  it("memuat Organization dan WebSite dengan alamat absolut", () => {
    expect(data["@context"]).toBe("https://schema.org");
    expect(organization?.name).toBe(SITE.name);
    expect(organization?.url).toBe("https://contoh.id/");
    expect(organization?.logo).toBe(
      "https://contoh.id/brand/servilens-logo.webp",
    );
    expect(website?.inLanguage).toBe("id");
  });

  it("WebSite menunjuk ke Organization lewat @id yang sama", () => {
    expect(website?.publisher).toEqual({ "@id": organization?.["@id"] });
  });

  it("tidak mengarang kontak atau profil sosial", () => {
    const text = JSON.stringify(data);
    expect(text).not.toContain("sameAs");
    const email: string = SITE.contactEmail;
    if (email.trim() === "") {
      expect(text).not.toContain("contactPoint");
    }
  });
});
