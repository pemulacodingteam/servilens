import { describe, expect, it } from "vitest";
import { APP_ENTRY, FOOTER_ITEMS, NAV_ITEMS, SITE } from "./site";

describe("navigasi situs", () => {
  it("memakai alamat absolut agar bekerja dari halaman mana pun", () => {
    for (const item of [...NAV_ITEMS, APP_ENTRY]) {
      expect(item.href.startsWith("/")).toBe(true);
    }
  });

  it("tautan bagian halaman mengarah ke beranda", () => {
    const sections = NAV_ITEMS.filter((item) => item.href.includes("#"));
    expect(sections.length).toBeGreaterThan(0);
    for (const item of sections) {
      expect(item.href.startsWith("/#")).toBe(true);
    }
  });

  it("navigasi beranda hanya berisi bagian halaman, bukan halaman aplikasi", () => {
    for (const item of NAV_ITEMS) {
      expect(item.href.startsWith("/#")).toBe(true);
      expect(item.href).not.toBe(APP_ENTRY.href);
    }
  });

  it("footer memuat halaman aplikasi tanpa alamat ganda", () => {
    const hrefs = FOOTER_ITEMS.map((item) => item.href);
    expect(hrefs).toContain(APP_ENTRY.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("tidak punya alamat ganda", () => {
    const hrefs = NAV_ITEMS.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

describe("kontak situs", () => {
  it("surel kontak kosong atau berbentuk alamat surel", () => {
    const email: string = SITE.contactEmail;
    expect(email === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)).toBe(true);
  });
});
