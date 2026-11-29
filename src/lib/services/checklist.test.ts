import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import {
  CHECKLIST_KEY_PREFIX,
  CHECKLIST_TTL_MS,
  checklistKey,
  countChecked,
  parseChecklist,
  serializeChecklist,
  toggleLabel,
} from "./checklist";

const NOW = Date.UTC(2026, 11, 1, 12, 0, 0);
const LABELS = ["KTP", "Pas foto", "Surat sehat"] as const;

function saved(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    v: 1,
    savedAt: NOW - 1000,
    checked: ["KTP", "Surat sehat"],
    ...overrides,
  });
}

describe("checklistKey", () => {
  it("memisahkan catatan per layanan", () => {
    expect(checklistKey("skck")).toBe(`${CHECKLIST_KEY_PREFIX}skck`);
    expect(checklistKey("skck")).not.toBe(checklistKey("ktp-el"));
  });
});

describe("parseChecklist", () => {
  it("mengembalikan label yang dicentang sesuai urutan daftar", () => {
    expect(
      parseChecklist(saved({ checked: ["Surat sehat", "KTP"] }), LABELS, NOW),
    ).toEqual(["KTP", "Surat sehat"]);
  });

  it("menganggap kosong bila belum ada catatan", () => {
    expect(parseChecklist(null, LABELS, NOW)).toEqual([]);
  });

  it("menganggap kosong data yang rusak atau bukan objek", () => {
    for (const raw of ["", "{", "null", "[]", "42", '"x"']) {
      expect(parseChecklist(raw, LABELS, NOW), raw).toEqual([]);
    }
  });

  it("menolak versi lain dan bentuk yang salah", () => {
    expect(parseChecklist(saved({ v: 2 }), LABELS, NOW)).toEqual([]);
    expect(parseChecklist(saved({ savedAt: "kemarin" }), LABELS, NOW)).toEqual(
      [],
    );
    expect(parseChecklist(saved({ savedAt: null }), LABELS, NOW)).toEqual([]);
    expect(parseChecklist(saved({ checked: "KTP" }), LABELS, NOW)).toEqual([]);
  });

  it("membuang elemen yang bukan teks", () => {
    expect(
      parseChecklist(saved({ checked: ["KTP", 7, null, {}] }), LABELS, NOW),
    ).toEqual(["KTP"]);
  });

  it("membuang catatan yang kedaluwarsa tetapi menerima yang tepat di batas", () => {
    expect(
      parseChecklist(
        saved({ savedAt: NOW - CHECKLIST_TTL_MS - 1 }),
        LABELS,
        NOW,
      ),
    ).toEqual([]);
    expect(
      parseChecklist(saved({ savedAt: NOW - CHECKLIST_TTL_MS }), LABELS, NOW),
    ).toEqual(["KTP", "Surat sehat"]);
  });

  it("membuang catatan dari masa depan yang jauh, menerima selisih jam kecil", () => {
    expect(
      parseChecklist(saved({ savedAt: NOW + 3 * 3600 * 1000 }), LABELS, NOW),
    ).toEqual(["KTP", "Surat sehat"]);
    expect(
      parseChecklist(saved({ savedAt: NOW + 48 * 3600 * 1000 }), LABELS, NOW),
    ).toEqual([]);
  });

  it("membuang label yang sudah tidak ada di daftar", () => {
    expect(
      parseChecklist(saved({ checked: ["KTP", "Dokumen lama"] }), LABELS, NOW),
    ).toEqual(["KTP"]);
  });

  it("tidak mengulang label yang muncul dobel", () => {
    expect(
      parseChecklist(saved({ checked: ["KTP", "KTP"] }), ["KTP", "KTP"], NOW),
    ).toEqual(["KTP"]);
  });
});

describe("serializeChecklist", () => {
  it("mengembalikan null bila tidak ada yang dicentang", () => {
    expect(serializeChecklist([], NOW)).toBeNull();
  });

  it("bisa dibaca kembali apa adanya", () => {
    const raw = serializeChecklist(["Pas foto", "KTP"], NOW);
    expect(raw).not.toBeNull();
    expect(parseChecklist(raw, LABELS, NOW)).toEqual(["KTP", "Pas foto"]);
  });

  it("tidak menyimpan apa pun selain versi, waktu, dan label", () => {
    const parsed = JSON.parse(serializeChecklist(["KTP"], NOW) ?? "{}");
    expect(Object.keys(parsed).sort()).toEqual(["checked", "savedAt", "v"]);
  });
});

describe("toggleLabel dan countChecked", () => {
  it("menambah lalu mencabut centang tanpa mengubah masukan", () => {
    const start = ["KTP"] as const;
    const added = toggleLabel(start, "Pas foto");
    expect(added).toEqual(["KTP", "Pas foto"]);
    expect(toggleLabel(added, "KTP")).toEqual(["Pas foto"]);
    expect(start).toEqual(["KTP"]);
  });

  it("menghitung hanya label yang masih ada di daftar", () => {
    expect(countChecked(["KTP", "Dokumen lama"], LABELS)).toBe(1);
    expect(countChecked([], LABELS)).toBe(0);
    expect(countChecked([...LABELS], LABELS)).toBe(LABELS.length);
  });
});

describe("data layanan", () => {
  it("setiap layanan punya label dokumen yang unik (dipakai sebagai id centang)", () => {
    for (const service of SERVICES) {
      const labels = service.documents.map((item) => item.label);
      expect(new Set(labels).size, service.slug).toBe(labels.length);
    }
  });
});
