import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(process.cwd(), "supabase", "migrations");
// Komentar SQL dibuang dulu supaya kata di dalamnya tidak dianggap perintah.
const stripComments = (text: string) => text.replace(/--.*$/gm, "");

const allSql = stripComments(
  readdirSync(DIR)
    .filter((file) => file.endsWith(".sql"))
    .map((file) => readFileSync(join(DIR, file), "utf8"))
    .join("\n"),
);

const file = readdirSync(DIR).find((name) =>
  name.endsWith("_grant_service_role.sql"),
);
const sql = file ? stripComments(readFileSync(join(DIR, file), "utf8")) : "";

const TABLES = [
  "services",
  "offices",
  "office_services",
  "reports",
  "admin_users",
  "admin_audit_log",
  "report_rate_limits",
] as const;

describe("migrasi hak service_role", () => {
  it("ada dan memberi hak baca tulis pada semua tabel", () => {
    expect(file).toBeDefined();
    const block =
      sql
        .split("grant select, insert, update, delete on table")[1]
        ?.split(";")[0] ?? "";
    for (const table of TABLES) expect(block).toContain(`public.${table}`);
    expect(block).toContain("to service_role");
  });

  it("view statistik hanya bisa dibaca", () => {
    expect(sql).toContain(
      "grant select on table public.office_service_stats to service_role",
    );
  });

  it("tidak memberi hak apa pun kepada anon, authenticated, atau public", () => {
    expect(sql).not.toMatch(/\bto\s+(anon|authenticated|public)\b/i);
    expect(allSql).not.toMatch(
      /\bgrant\s[^;]*?\sto\s+[^;]*\b(anon|authenticated|public)\b/i,
    );
  });
});
