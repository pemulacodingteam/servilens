import { describe, expect, it } from "vitest";
import { buildShareUrl } from "./share";

describe("buildShareUrl", () => {
  it("membuang query dan fragmen tetapi menyimpan path", () => {
    expect(
      buildShareUrl("https://servilens.example/indeks/kantor-a?x=1#bagian"),
    ).toBe("https://servilens.example/indeks/kantor-a");
  });

  it("menerima http untuk pengembangan lokal", () => {
    expect(buildShareUrl("http://localhost:3000/indeks")).toBe(
      "http://localhost:3000/indeks",
    );
  });

  it("menolak skema selain http dan https serta alamat rusak", () => {
    for (const href of [
      "javascript:alert(1)",
      "data:text/html,hi",
      "ftp://example.com/a",
      "bukan alamat",
      "",
    ]) {
      expect(buildShareUrl(href), href).toBeNull();
    }
  });
});
