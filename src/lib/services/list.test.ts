import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import { filterServiceItems, toListItem } from "./list";

const ITEMS = SERVICES.map(toListItem);

describe("toListItem", () => {
  it("hanya memuat bidang yang dipakai kartu", () => {
    const item = toListItem(SERVICES[0]!);
    expect(Object.keys(item).sort()).toEqual([
      "agency",
      "documentCount",
      "feeLabel",
      "name",
      "scope",
      "slug",
    ]);
    expect(item.documentCount).toBe(SERVICES[0]!.documents.length);
  });
});

describe("filterServiceItems", () => {
  it("mengembalikan semua layanan bila kata kunci kosong atau spasi", () => {
    expect(filterServiceItems(ITEMS, "")).toHaveLength(ITEMS.length);
    expect(filterServiceItems(ITEMS, "   ")).toHaveLength(ITEMS.length);
  });

  it("tidak membedakan huruf besar dan kecil", () => {
    const slugs = filterServiceItems(ITEMS, "skck").map((item) => item.slug);
    expect(slugs).toEqual(["skck"]);
    expect(filterServiceItems(ITEMS, "SkCk").map((item) => item.slug)).toEqual(
      slugs,
    );
  });

  it("mencocokkan nama, cakupan, dan instansi", () => {
    expect(
      filterServiceItems(ITEMS, "kependudukan").map((item) => item.slug),
    ).toContain("kartu-keluarga");
    expect(filterServiceItems(ITEMS, "satpas").length).toBeGreaterThan(0);
  });

  it("menemukan layanan kependudukan baru lewat namanya", () => {
    const slugsFor = (query: string) =>
      filterServiceItems(ITEMS, query).map((item) => item.slug);
    expect(slugsFor("ktp")).toEqual(["ktp-el"]);
    expect(slugsFor("akta")).toEqual(["akta-kelahiran"]);
    expect(slugsFor("pindah")).toEqual(["surat-pindah"]);
  });

  it("mewajibkan semua kata cocok", () => {
    expect(filterServiceItems(ITEMS, "sim skck")).toEqual([]);
  });

  it("mengembalikan daftar kosong bila tidak ada yang cocok", () => {
    expect(filterServiceItems(ITEMS, "paspor")).toEqual([]);
  });
});
