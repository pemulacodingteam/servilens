import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cssUrl, protectedImageAttributes } from "./protected-image-shared";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    const isSource = /\.tsx?$/.test(name) && !name.endsWith(".test.ts");
    return isSource ? [path] : [];
  });
}

describe("atribut gambar terlindungi", () => {
  it("gambar berlabel menjadi role img dengan aria-label", () => {
    const attrs = protectedImageAttributes({
      src: "/a.webp",
      label: "Logo",
      width: 100,
      height: 50,
    });
    expect(attrs.role).toBe("img");
    expect(attrs["aria-label"]).toBe("Logo");
    expect(attrs["aria-hidden"]).toBeUndefined();
    expect(attrs.className).not.toContain("decorative-image");
  });

  it("gambar tanpa label dekoratif dan disembunyikan dari pembaca layar", () => {
    for (const label of [undefined, ""]) {
      const attrs = protectedImageAttributes({ src: "/a.webp", label });
      expect(attrs["aria-hidden"]).toBe(true);
      expect(attrs.role).toBeUndefined();
      expect(attrs.className).toContain("decorative-image");
    }
  });

  it("memesan ruang lewat aspect-ratio agar tidak ada layout shift", () => {
    const { style } = protectedImageAttributes({
      src: "/a.webp",
      label: "x",
      width: 200,
      height: 144,
    });
    expect(style.aspectRatio).toBe("200 / 144");
    expect(style.width).toBe(200);
    expect(style.maxWidth).toBe("100%");
  });

  it("mode fill mengisi induk dan tidak memberi ukuran sendiri", () => {
    const { className, style } = protectedImageAttributes({
      src: "/a.webp",
      fill: true,
    });
    expect(className).toContain("absolute inset-0");
    expect(style.width).toBeUndefined();
    expect(style.backgroundSize).toBe("cover");
  });

  it("url CSS di-escape sehingga tanda kutip tidak bisa keluar dari url()", () => {
    expect(cssUrl("/a.webp")).toBe('url("/a.webp")');
    expect(cssUrl('/a");color:red;("')).toBe('url("/a\\");color:red;(\\"")');
  });
});

describe("aturan gambar di kode sumber", () => {
  const files = sourceFiles(join(process.cwd(), "src"));

  it("tidak ada <img> atau next/image di luar komponen terlindungi", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      const code = source
        .replace(/\/\/.*$/gm, "")
        .replace(/\/\*[\s\S]*?\*\//g, "");
      expect(code, file).not.toMatch(/<img[\s>]/);
      expect(code, file).not.toContain("next/image");
    }
  });

  it("CSS memuat aturan drag, seleksi, overlay, dan reduced motion", () => {
    const css = readFileSync(
      join(process.cwd(), "src", "app", "globals.css"),
      "utf8",
    );
    expect(css).toContain("-webkit-user-drag: none");
    expect(css).toContain("user-select: none");
    expect(css).toContain(".protected-image::after");
    expect(css).toContain("pointer-events: none");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });

  it("konteks menu global tidak dimatikan", () => {
    for (const file of files) {
      expect(readFileSync(file, "utf8"), file).not.toContain("contextmenu");
    }
  });

  it("cache setahun immutable hanya aman karena semua rujukan aset berversi", () => {
    const headers = readFileSync(
      join(process.cwd(), "public", "_headers"),
      "utf8",
    );
    expect(headers).toContain("/brand/*");
    expect(headers).toContain("/images/*");
    expect(headers).toContain("/lottie/*");
    expect(headers).toContain("/_next/static/*");
    // Hanya baris aturan, bukan komentar yang menyebut nama header.
    const rules = headers
      .split("\n")
      .filter((line) => line.trim().startsWith("Cache-Control:"));
    expect(rules.length).toBe(4);
    for (const rule of rules) {
      expect(rule).toContain("max-age=31536000");
      expect(rule).toContain("immutable");
    }

    const rawReference = /["'`]\/(brand|images)\//;
    for (const file of files) {
      if (file.endsWith("assets.ts")) continue;
      const offenders = readFileSync(file, "utf8")
        .split("\n")
        .filter(
          (line) => rawReference.test(line) && !line.includes("assetUrl("),
        );
      expect(offenders, file).toEqual([]);
    }
  });
});
