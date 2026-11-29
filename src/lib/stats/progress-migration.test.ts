import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MIN_REPORTS_FOR_STATS } from "@/lib/reports/constants";
import { ProgressRowSchema } from "./schema";

const DIR = join(process.cwd(), "supabase", "migrations");
const files = readdirSync(DIR).sort();
const name = files.find((file) => file.endsWith("_report_progress_view.sql"));
const sql = name ? readFileSync(join(DIR, name), "utf8") : "";
const code = sql.replace(/--.*$/gm, "");
const queries = readFileSync(
  join(process.cwd(), "src", "lib", "stats", "queries.ts"),
  "utf8",
);

describe("migrasi view progres", () => {
  it("ada dan berurutan setelah migrasi karantina lonjakan", () => {
    expect(name).toBeDefined();
    expect(files.indexOf(name ?? "")).toBeGreaterThan(
      files.findIndex((file) => file.endsWith("_burst_quarantine.sql")),
    );
  });

  it("memakai security_invoker dan saringan yang sama dengan view statistik", () => {
    expect(code).toContain("with (security_invoker = true)");
    expect(code).toContain(
      "where r.status = 'approved' and r.official_fee_idr is not null",
    );
    expect(code).toContain(
      "group by r.office_id, r.service_slug, r.fee_variant, r.official_fee_idr",
    );
  });

  it("tidak menulis batas minimum di SQL, batas ada di kode", () => {
    expect(code).not.toMatch(/having\s+count/i);
    expect(code).not.toContain(`>= ${MIN_REPORTS_FOR_STATS}`);
    expect(code).not.toContain(`< ${MIN_REPORTS_FOR_STATS}`);
  });

  it("hanya memuat jumlah, tanpa biaya yang dibayar, durasi, atau tanggal", () => {
    expect(code).not.toMatch(/paid_amount_idr|duration_minutes|created_at/);
    expect(code).not.toMatch(/experienced_on|submission_key/);
  });

  it("mencabut hak anon dan authenticated serta hanya memberi hak ke service_role", () => {
    expect(code).toMatch(
      /revoke all on table public\.office_service_report_counts\s+from anon, authenticated;/,
    );
    expect(code).toContain(
      "grant select on table public.office_service_report_counts to service_role;",
    );
    expect(code).not.toMatch(/\bto\s+(anon|authenticated|public)\b/i);
  });

  it("memuat setiap kolom yang dibaca skema baris", () => {
    for (const column of Object.keys(ProgressRowSchema.shape)) {
      expect(code, column).toMatch(new RegExp(`\\b${column}\\b`));
    }
  });

  it("dibaca oleh query dengan nama view yang sama", () => {
    expect(queries).toContain('.from("office_service_report_counts")');
    expect(queries).toContain('.lt("report_count", MIN_REPORTS_FOR_STATS)');
  });
});
