import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUDIT_ACTION_LABEL } from "@/lib/admin/format";

const DIR = join(process.cwd(), "supabase", "migrations");
const name = readdirSync(DIR)
  .filter((file) => file.endsWith("_hardening_and_admin.sql"))
  .at(0);
const sql = name ? readFileSync(join(DIR, name), "utf8") : "";

const NEW_TABLES = [
  "report_rate_limits",
  "admin_users",
  "admin_audit_log",
] as const;

const FUNCTIONS = [
  "consume_report_quota(text, integer, integer)",
  "moderate_report(uuid, text, uuid)",
  "set_office_active(uuid, boolean, uuid)",
] as const;

describe("migrasi pengerasan dan admin", () => {
  it("ada", () => {
    expect(name).toBeDefined();
  });

  it("mengaktifkan RLS dan mencabut hak pada tabel baru", () => {
    for (const table of NEW_TABLES) {
      expect(sql).toContain(
        `alter table public.${table} enable row level security`,
      );
      expect(sql).toMatch(
        new RegExp(
          `revoke all on table[\\s\\S]*public\\.${table}[\\s\\S]*from anon, authenticated`,
        ),
      );
    }
  });

  it("menutup hak bawaan untuk tabel, urutan, dan fungsi baru", () => {
    expect(sql).toMatch(
      /alter default privileges[\s\S]*revoke all on tables from anon, authenticated/,
    );
    expect(sql).toMatch(
      /alter default privileges[\s\S]*revoke all on sequences from anon, authenticated/,
    );
    expect(sql).toMatch(
      /alter default privileges[\s\S]*revoke execute on functions from public, anon, authenticated/,
    );
  });

  it("mengunci pencarian skema pada setiap fungsi", () => {
    const definitions = sql.split("create function ").slice(1);
    expect(definitions.length).toBe(4);
    for (const definition of definitions) {
      expect(definition.split("$$")[0]).toContain("set search_path = ''");
    }
  });

  it("fungsi yang dipanggil server hanya dapat dijalankan service_role", () => {
    for (const signature of FUNCTIONS) {
      expect(sql).toContain(`revoke all on function public.${signature}`);
      expect(sql).toContain(
        `grant execute on function public.${signature}\n  to service_role`,
      );
    }
  });

  it("mencatat audit dalam fungsi yang sama dengan perubahan", () => {
    for (const fn of ["moderate_report", "set_office_active"]) {
      const body =
        sql.split(`create function public.${fn}`)[1]?.split("$$;")[0] ?? "";
      expect(body, fn).toContain("update public.");
      expect(body, fn).toContain("insert into public.admin_audit_log");
    }
  });

  it("daftar aksi audit di basis data sama dengan label di kode", () => {
    const block = sql.split("check (action in (")[1]?.split("))")[0] ?? "";
    const actions = [...block.matchAll(/'([a-z.]+)'/g)].map(
      (match) => match[1],
    );
    expect(actions.sort()).toEqual(Object.keys(AUDIT_ACTION_LABEL).sort());
  });

  it("menjaga tanggal pengalaman dengan pemicu pada zona WIB", () => {
    expect(sql).toContain("Asia/Jakarta");
    expect(sql).toContain("before insert on public.reports");
  });

  it("hanya menyimpan hash IP sepanjang 64 karakter, bukan IP asli", () => {
    expect(sql).toContain("char_length(ip_hash) = 64");
  });
});
