import { describe, expect, it } from "vitest";
import {
  getBackTarget,
  getSectionTitle,
  matchNav,
  toAriaCurrent,
} from "./nav-match";

describe("matchNav", () => {
  it("mengenali halaman persis dan bagian induknya", () => {
    expect(matchNav("/layanan", "/layanan")).toBe("page");
    expect(matchNav("/layanan/skck", "/layanan")).toBe("section");
  });

  it("tidak menandai Beranda aktif di semua rute", () => {
    expect(matchNav("/", "/")).toBe("page");
    expect(matchNav("/layanan", "/")).toBeNull();
  });

  it("tidak menganggap awalan nama yang mirip sebagai induk", () => {
    expect(matchNav("/layanan-baru", "/layanan")).toBeNull();
  });
});

describe("toAriaCurrent", () => {
  it("memetakan hasil cocok ke nilai aria-current", () => {
    expect(toAriaCurrent("page")).toBe("page");
    expect(toAriaCurrent("section")).toBe("true");
    expect(toAriaCurrent(null)).toBeUndefined();
  });
});

describe("getSectionTitle", () => {
  it("memakai judul bagian aktif", () => {
    expect(getSectionTitle("/layanan")).toBe("Layanan");
    expect(getSectionTitle("/layanan/skck")).toBe("Layanan");
    expect(getSectionTitle("/")).toBe("Beranda");
  });

  it("jatuh ke nama situs bila tidak ada yang cocok", () => {
    expect(getSectionTitle("/tidak-ada")).toBe("Servilens");
  });
});

describe("getBackTarget", () => {
  it("dari halaman detail kembali ke daftar", () => {
    expect(getBackTarget("/layanan/skck")).toEqual({
      href: "/layanan",
      label: "Layanan",
    });
  });

  it("dari halaman bagian atau beranda kembali ke beranda", () => {
    expect(getBackTarget("/layanan")).toEqual({
      href: "/",
      label: "Beranda",
    });
    expect(getBackTarget("/")).toEqual({ href: "/", label: "Beranda" });
  });
});
