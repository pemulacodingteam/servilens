import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FLAG_REASONS } from "./plausibility";

const DIR = join(process.cwd(), "supabase", "migrations");

function migration(suffix: string): string {
  const name = readdirSync(DIR).find((file) => file.endsWith(suffix));
  return name ? readFileSync(join(DIR, name), "utf8") : "";
}

const sql = migration("_report_quarantine.sql");
const code = sql.replace(/--.*$/gm, "");

describe("migrasi karantina laporan", () => {
  it("ada", () => {
    expect(sql).not.toBe("");
  });

  it("menambah status ditahan tanpa menghapus status lama", () => {
    expect(code).toContain(
      "check (status in ('approved', 'rejected', 'pending'))",
    );
  });

  it("daftar alasan penahanan sama dengan kode", () => {
    const block = code.split("flag_reasons <@ array[")[1]?.split("]")[0] ?? "";
    const reasons = [...block.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    expect([...reasons].sort()).toEqual([...FLAG_REASONS].sort());
  });

  it("fungsi pengiriman mengunci pencarian skema dan hanya untuk service_role", () => {
    const definition = code.split("create function public.submit_report")[1];
    expect(definition?.split("$$")[0]).toContain("set search_path = ''");
    expect(code).toMatch(
      /revoke all on function public\.submit_report\([\s\S]*?\) from public, anon, authenticated;/,
    );
    expect(code).toMatch(
      /grant execute on function public\.submit_report\([\s\S]*?\)\s+to service_role;/,
    );
  });

  it("menentukan status dan menyimpan dalam satu fungsi, tanpa laporan ganda", () => {
    expect(code).toContain("on conflict (submission_key) do nothing");
    expect(code).toContain("insert into public.reports");
    expect(code).toContain("'duplicate'");
  });

  it("tidak membuat kebijakan akses publik", () => {
    expect(code).not.toMatch(/create policy/i);
  });
});
