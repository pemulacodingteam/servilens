import { readFileSync } from "node:fs";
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

  it("cookie sesi selalu HttpOnly dan SameSite", () => {
    const source = readFileSync(
      join(process.cwd(), "src", "lib", "supabase", "server.ts"),
      "utf8",
    );
    expect(source).toContain("httpOnly: true");
    expect(source).toContain('sameSite: "lax"');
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
