import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BURST_DAY_MAX, BURST_HOUR_MAX } from "./constants";

const DIR = join(process.cwd(), "supabase", "migrations");
const name = readdirSync(DIR).find((file) =>
  file.endsWith("_burst_quarantine.sql"),
);
const sql = name ? readFileSync(join(DIR, name), "utf8") : "";
const code = sql.replace(/--.*$/gm, "");

describe("migrasi karantina lonjakan", () => {
  it("ada dan berurutan setelah migrasi karantina", () => {
    expect(name).toBeDefined();
    const files = readdirSync(DIR).sort();
    expect(files.indexOf(name ?? "")).toBeGreaterThan(
      files.findIndex((file) => file.endsWith("_report_quarantine.sql")),
    );
  });

  it("mengganti fungsi lama, bukan menambah versi kedua yang ambigu", () => {
    expect(code).toContain(
      "drop function public.submit_report(\n  uuid, text, text, integer, integer, integer, date, uuid, text[]\n);",
    );
  });

  it("tidak menulis angka batas di SQL, batas datang dari argumen", () => {
    expect(code).toContain("p_hour_max");
    expect(code).toContain("p_day_max");
    expect(code).not.toContain(`>= ${BURST_HOUR_MAX}`);
    expect(code).not.toContain(`>= ${BURST_DAY_MAX}`);
  });

  it("mengunci hitungan per kelompok dan tidak menghitung laporan ditolak", () => {
    expect(code).toContain("pg_advisory_xact_lock");
    expect(code).toContain("status <> 'rejected'");
  });

  it("mengunci pencarian skema dan hanya untuk service_role", () => {
    const definition = code.split("create function public.submit_report")[1];
    expect(definition?.split("$$")[0]).toContain("set search_path = ''");
    expect(code).toMatch(
      /revoke all on function public\.submit_report\([\s\S]*?\) from public, anon, authenticated;/,
    );
    expect(code).toMatch(
      /grant execute on function public\.submit_report\([\s\S]*?\)\s+to service_role;/,
    );
  });

  it("memakai batas yang masuk akal", () => {
    expect(BURST_HOUR_MAX).toBeGreaterThanOrEqual(1);
    expect(BURST_DAY_MAX).toBeGreaterThanOrEqual(BURST_HOUR_MAX);
  });
});
