import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("konfigurasi deploy", () => {
  const wrangler = read("wrangler.jsonc");
  const workflow = read(".github/workflows/deploy.yml");

  it("wrangler hanya memuat variabel publik di blok vars", () => {
    const block = /"vars"\s*:\s*\{([^}]*)\}/.exec(wrangler)?.[1] ?? "";
    const keys = [...block.matchAll(/"([A-Z0-9_]+)"\s*:/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) expect(key).toMatch(/^NEXT_PUBLIC_/);
  });

  it("tidak ada kunci rahasia tertulis di wrangler maupun workflow", () => {
    for (const text of [wrangler, workflow]) {
      expect(text).not.toMatch(/sb_secret_/);
      expect(text).not.toMatch(/SUPABASE_SECRET_KEY\s*[:=]\s*"?\w/);
    }
  });

  it("deploy menunggu verifikasi dan memakai instalasi bersih", () => {
    expect(workflow).toMatch(/deploy:\s*\n\s*needs:\s*verify/);
    expect(workflow).toContain("npm ci");
    expect(workflow).toContain("npm run verify:quick");
  });

  it("token Cloudflare hanya dibaca dari GitHub Secrets", () => {
    expect(workflow).toContain("${{ secrets.CLOUDFLARE_API_TOKEN }}");
    expect(workflow).toContain("${{ secrets.CLOUDFLARE_ACCOUNT_ID }}");
  });

  it("compatibility flag Node aktif untuk Supabase dan OpenNext", () => {
    expect(wrangler).toContain("nodejs_compat");
  });

  it("header keamanan dan no-store untuk admin terpasang", () => {
    const config = read("next.config.ts");
    for (const key of [
      "X-Content-Type-Options",
      "X-Frame-Options",
      "Referrer-Policy",
      "Permissions-Policy",
    ]) {
      expect(config).toContain(key);
    }
    expect(config).toContain("/admin/:path*");
    expect(config).toContain("no-store");
  });

  it("CSP produksi melarang objek, base tag, bingkai luar, dan eval", () => {
    const config = read("next.config.ts");
    expect(config).toContain("Content-Security-Policy");
    for (const directive of [
      "default-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ]) {
      expect(config).toContain(directive);
    }
    expect(config).not.toContain("unsafe-eval");
    expect(config).toContain('process.env.NODE_ENV === "production"');
  });

  it("HSTS berlaku satu tahun termasuk subdomain", () => {
    const config = read("next.config.ts");
    expect(config).toContain("max-age=31536000; includeSubDomains");
  });

  it("aset hasil build ber-hash di-cache setahun immutable", () => {
    const headers = read("public/_headers");
    expect(headers).toMatch(
      /\/_next\/static\/\*\s*\n\s*Cache-Control:\s*public, max-age=31536000, immutable/,
    );
  });

  it("header X-Powered-By dimatikan dan http dialihkan ke https", () => {
    const config = read("next.config.ts");
    expect(config).toContain("poweredByHeader: false");
    expect(config).toContain("x-forwarded-proto");
    expect(config).toMatch(/permanent:\s*true/);
  });
});
