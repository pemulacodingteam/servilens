import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(process.cwd(), "supabase", "migrations");
const name = readdirSync(DIR)
  .filter((file) => file.endsWith("_login_rate_limit_and_active_office.sql"))
  .at(0);
const sql = name ? readFileSync(join(DIR, name), "utf8") : "";

describe("migrasi pembatas laju umum dan penjaga kantor aktif", () => {
  it("ada", () => {
    expect(name).toBeDefined();
  });

  it("tabel baru memakai RLS dan tanpa hak untuk anon atau authenticated", () => {
    expect(sql).toContain(
      "alter table public.rate_limit_hits enable row level security",
    );
    expect(sql).toContain(
      "revoke all on table public.rate_limit_hits from anon, authenticated",
    );
  });

  it("hak tabel dan fungsi hanya untuk service_role", () => {
    expect(sql).toContain(
      "grant execute on function public.consume_rate_limit(text, text, integer, integer)\n  to service_role",
    );
    expect(sql).toContain(
      "grant select, insert, update, delete on table public.rate_limit_hits\n  to service_role",
    );
    expect(sql).not.toMatch(
      /\bgrant\b[^;]*\bto\s+(anon|authenticated|public)\b/i,
    );
  });

  it("fungsi mengunci pencarian skema dan dicabut dari peran publik", () => {
    const definitions = sql.split("create function ").slice(1);
    expect(definitions.length).toBe(2);
    for (const definition of definitions) {
      expect(definition.split("$$")[0]).toContain("set search_path = ''");
    }
    for (const signature of [
      "consume_rate_limit(text, text, integer, integer)",
      "reports_require_active_office()",
    ]) {
      expect(sql).toContain(
        `revoke all on function public.${signature}\n  from public, anon, authenticated`,
      );
    }
  });

  it("hanya menyimpan hash 64 karakter dan membuang baris lama", () => {
    expect(sql).toContain("char_length(key_hash) = 64");
    expect(sql).toContain("interval '2 days'");
  });

  it("laporan ke kantor nonaktif ditolak di basis data", () => {
    expect(sql).toContain("before insert on public.reports");
    expect(sql).toMatch(/where id = new\.office_id and is_active/);
  });
});
