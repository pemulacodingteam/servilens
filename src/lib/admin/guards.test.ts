import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(process.cwd(), "src", "app", "admin");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const PANEL_PAGES = [
  "(panel)/page.tsx",
  "(panel)/kantor/page.tsx",
  "(panel)/riwayat/page.tsx",
] as const;

// Layout dan halaman dirender terpisah, jadi layout saja tidak melindungi data.
describe("penjaga akses admin", () => {
  it("setiap halaman panel memeriksa sesi sendiri sebelum memuat data", () => {
    for (const page of PANEL_PAGES) {
      const source = read(page);
      const guard = source.indexOf("await requireAdmin()");
      const firstQuery = source.search(/createAdminClient\(\)/);
      expect(guard, page).toBeGreaterThan(-1);
      expect(firstQuery, page).toBeGreaterThan(guard);
    }
  });

  it("layout panel juga memeriksa sesi", () => {
    expect(read("(panel)/layout.tsx")).toContain("await requireAdmin()");
  });

  it("setiap aksi yang mengubah data memeriksa sesi dan memvalidasi masukan", () => {
    const source = read("(panel)/actions.ts");
    const bodies = source.split(/export async function /).slice(1);
    const mutating = bodies.filter((body) => !body.startsWith("logoutAction"));
    expect(mutating.length).toBe(2);
    for (const body of mutating) {
      expect(body).toContain("await getAdminSession()");
      expect(body).toContain("safeParse");
      expect(body.indexOf("getAdminSession")).toBeLessThan(
        body.indexOf("createAdminClient"),
      );
    }
  });

  it("area admin tidak diindeks mesin pencari", () => {
    expect(read("layout.tsx")).toContain("index: false");
  });

  it("cookie sesi HttpOnly, SameSite, berumur satu jam, dan dibatasi path", () => {
    const source = readFileSync(
      join(process.cwd(), "src", "lib", "supabase", "server.ts"),
      "utf8",
    );
    expect(source).toContain("httpOnly: true");
    expect(source).toContain('sameSite: "lax"');
    expect(source).toContain("ADMIN_COOKIE_MAX_AGE_SECONDS = 3600");
    expect(source).toContain('ADMIN_COOKIE_PATH = "/admin"');
    expect(source).toContain("maxAge: removing ? 0");
  });

  it("sesi admin memvalidasi token ke server dan mensyaratkan akun terdaftar", () => {
    const source = readFileSync(
      join(process.cwd(), "src", "lib", "admin", "session.ts"),
      "utf8",
    );
    expect(source).toContain("auth.getUser()");
    expect(source).toContain("isRegisteredAdmin(data.user.id)");
    // Halaman panel tanpa sesi diarahkan ke halaman masuk.
    expect(source).toContain("redirect(LOGIN_PATH)");
  });

  it("tidak ada sisa rute atau kode verifikasi dua langkah", () => {
    expect(existsSync(join(ROOT, "mfa"))).toBe(false);
    const source = readFileSync(
      join(process.cwd(), "src", "lib", "admin", "session.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/mfa|aal2/i);
  });

  it("masuk admin dibatasi lajunya sebelum kata sandi diperiksa", () => {
    const source = read("masuk/actions.ts");
    const limit = source.indexOf("await registerAttempt(");
    const password = source.indexOf("await authenticate(");
    expect(limit).toBeGreaterThan(-1);
    expect(password).toBeGreaterThan(limit);
    expect(source).toContain("LOGIN_IP_RULE");
    expect(source).toContain("LOGIN_ACCOUNT_RULE");
  });

  it("log masuk tidak memuat email maupun kata sandi", () => {
    const source = read("masuk/actions.ts");
    const logCalls = source.match(/console\.(info|warn|error)\([^;]*;/g) ?? [];
    expect(logCalls.length).toBeGreaterThan(0);
    for (const call of logCalls) {
      expect(call).not.toMatch(/\b(email|password)\b/);
    }
  });

  it("kunci rahasia tidak dipakai di klien sesi dan tidak berawalan NEXT_PUBLIC", () => {
    const source = readFileSync(
      join(process.cwd(), "src", "lib", "supabase", "server.ts"),
      "utf8",
    );
    expect(source).not.toContain("SUPABASE_SECRET_KEY");
    expect(source).not.toContain("createAdminClient");
  });
});
