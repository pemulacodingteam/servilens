import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("gerak landing page", () => {
  const css = read("src/app/globals.css");

  it("keyframes masuk hanya transform, tanpa opacity awal 0", () => {
    const block = /@keyframes rise\s*\{[\s\S]*?\n\}\n/.exec(css)?.[0] ?? "";
    expect(block).not.toContain("opacity");
    expect(block).toContain("transform");
    expect(block).not.toMatch(/\b(top|left|width|height|margin|padding)\s*:/);
  });

  it("hero tidak disembunyikan oleh animasi masuk (hanya transform)", () => {
    const block =
      /@keyframes rise-soft\s*\{[\s\S]*?\n\}\n/.exec(css)?.[0] ?? "";
    expect(block).toContain("transform");
    expect(block).not.toContain("opacity");
    expect(css).toMatch(/\.hero-rise\s*\{[^}]*rise-soft/);
  });

  it("reveal hanya aktif lewat atribut sehingga konten aman tanpa JavaScript", () => {
    expect(css).toContain('[data-reveal="hidden"]');
    expect(css).not.toMatch(/\.reveal\s*\{[^}]*opacity:\s*0/);
  });

  it("kurangi gerak mematikan durasi dan jeda animasi dan transisi", () => {
    const reduce = css.slice(css.indexOf("prefers-reduced-motion: reduce"));
    for (const rule of [
      "animation-duration",
      "animation-delay",
      "transition-duration",
      "transition-delay",
    ]) {
      expect(reduce).toContain(rule);
    }
  });

  it("reveal tidak menyembunyikan elemen yang sudah terlihat", () => {
    const source = read("src/components/ui/reveal.tsx");
    expect(source).toContain("getBoundingClientRect");
    expect(source).toContain("IntersectionObserver");
    expect(source).toContain("observer.disconnect()");
  });
});

describe("FAQ accordion", () => {
  const source = read("src/components/home/faq-accordion.tsx");

  it("aksesibel: tombol, aria-expanded, aria-controls, region, inert", () => {
    for (const token of [
      'type="button"',
      "aria-expanded={open}",
      "aria-controls={panelId}",
      'role="region"',
      "aria-labelledby={buttonId}",
      "inert={!open}",
    ]) {
      expect(source).toContain(token);
    }
  });

  it("satu pertanyaan terbuka sekaligus dan bisa ditutup", () => {
    expect(source).toContain("useState<number | null>(0)");
    expect(source).toContain("setOpenIndex(open ? null : index)");
  });

  it("buka tutup dianimasikan", () => {
    expect(source).toContain("grid-rows-[1fr]");
    expect(source).toContain("grid-rows-[0fr]");
    expect(source).toContain("transition-[grid-template-rows,opacity]");
  });
});

describe("gerak dashboard", () => {
  const css = read("src/app/globals.css");

  it("bilah indeks hanya memakai transform dan tertahan saat kartu belum muncul", () => {
    const block = /@keyframes grow\s*\{[\s\S]*?\n\}\n/.exec(css)?.[0] ?? "";
    expect(block).toContain("transform");
    expect(block).not.toMatch(/\bwidth\s*:/);
    expect(css).toContain('[data-reveal="hidden"] .bar-grow');
    expect(css).toContain("animation-play-state: paused");
  });

  it("angka naik tidak berjalan pada mode kurangi gerak dan memuat nilai akhir untuk pembaca layar", () => {
    const source = read("src/components/ui/count-up.tsx");
    expect(source).toContain("prefers-reduced-motion: reduce");
    expect(source).toContain('className="sr-only"');
    expect(source).toContain("String(value)");
  });

  it("cincin skor menganimasikan stroke-dashoffset saja dan tertahan saat kartu belum muncul", () => {
    const block = /@keyframes ring\s*\{[\s\S]*?\n\}\n/.exec(css)?.[0] ?? "";
    expect(block).toContain("stroke-dashoffset");
    expect(block).not.toMatch(/\b(width|height|top|left|margin|padding)\s*:/);
    expect(css).toContain('[data-reveal="hidden"] .ring-draw');
  });

  it("fade baris tabel hanya memakai opacity", () => {
    const block = /@keyframes fade\s*\{[\s\S]*?\n\}\n/.exec(css)?.[0] ?? "";
    expect(block).toContain("opacity");
    expect(block).not.toContain("transform");
  });

  it("cincin skor tidak digambar untuk skor 0 dan dekoratif untuk pembaca layar", () => {
    const source = read("src/components/stats/score-ring.tsx");
    expect(source).toContain("clamped > 0");
    expect(source).toContain('aria-hidden="true"');
    expect(source).toContain("pathLength={100}");
  });

  it("kartu ringkasan dan kartu kantor tidak punya efek hover", () => {
    for (const path of [
      "src/components/app/stat-card.tsx",
      "src/components/stats/office-stats-card.tsx",
    ]) {
      expect(read(path), path).not.toMatch(
        /hover:(shadow|border|-?translate|scale)/,
      );
    }
    expect(read("src/app/globals.css")).not.toContain("--shadow-card-hover");
  });

  it("tombol dan tautan tidak memakai efek tekan berskala atau panah bergeser", () => {
    for (const path of [
      "src/components/ui/button-link.tsx",
      "src/components/services/service-card.tsx",
      "src/components/home/hero.tsx",
    ]) {
      const source = read(path);
      expect(source, path).not.toMatch(/active:scale/);
      expect(source, path).not.toMatch(/group-hover:-?translate/);
    }
  });

  it("grafik dashboard baru: batang naik pakai transform, donat pakai dasharray, semua tertahan sebelum reveal", () => {
    const rise = /@keyframes grow-y\s*\{[\s\S]*?\n\}\n/.exec(css)?.[0] ?? "";
    expect(rise).toContain("transform");
    expect(rise).not.toMatch(/\b(height|width|top|left)\s*:/);

    const seg = /@keyframes seg\s*\{[\s\S]*?\n\}\n/.exec(css)?.[0] ?? "";
    expect(seg).toContain("stroke-dasharray");

    for (const cls of [".bar-rise", ".seg-draw", ".block-in"]) {
      expect(css).toContain(`[data-reveal="hidden"] ${cls}`);
    }
  });

  it("kolom grafik blok bisa dioperasikan keyboard dan pembaca layar", () => {
    const source = read("src/components/stats/report-blocks.tsx");
    for (const token of [
      'type="button"',
      "aria-pressed={selected}",
      "aria-label={",
      'aria-live="polite"',
      "onFocus=",
    ]) {
      expect(source).toContain(token);
    }
  });
});
