import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import {
  MAX_DURATION_MINUTES,
  MAX_PAID_IDR,
  MIN_REPORTS_FOR_STATS,
} from "./constants";

const DIR = join(process.cwd(), "supabase", "migrations");
const migrations = readdirSync(DIR)
  .filter((name) => name.endsWith(".sql"))
  .sort()
  .map((name) => [name, readFileSync(join(DIR, name), "utf8")] as const);
const sql = migrations.map(([, text]) => text).join("\n");

const TABLES = ["services", "offices", "office_services", "reports"] as const;

const code = sql.replace(/--.*$/gm, "");

function insertBlocks(table: string): string[] {
  const pattern = new RegExp(
    `insert into public\\.${table}\\b([\\s\\S]*?);`,
    "g",
  );
  return [...code.matchAll(pattern)].map((match) => match[1] ?? "");
}

function seededServiceSlugs(): string[] {
  return insertBlocks("services").flatMap((block) =>
    [...block.matchAll(/\('([a-z0-9-]+)'\s*,/g)].map((m) => m[1] as string),
  );
}

function seededOfficeSlugs(): string[] {
  return insertBlocks("offices").flatMap((block) =>
    [...block.matchAll(/^\s*\('([a-z0-9-]+)',/gm)].map((m) => m[1] as string),
  );
}

function seededLinks(): [string, string][] {
  return insertBlocks("office_services").flatMap((block) =>
    [...block.matchAll(/\('([a-z0-9-]+)',\s*'([a-z0-9-]+)'\)/g)].map(
      (m) => [m[1] as string, m[2] as string] as [string, string],
    ),
  );
}

describe("migrasi basis data", () => {
  it("memuat slug layanan yang sama dengan konten, dengan urutan yang sama", () => {
    expect(seededServiceSlugs()).toEqual(
      SERVICES.map((service) => service.slug),
    );
  });

  it("hanya menautkan kantor dan layanan yang terdaftar di migrasi", () => {
    const services = new Set(seededServiceSlugs());
    const offices = new Set(seededOfficeSlugs());
    const links = seededLinks();
    expect(links.length).toBeGreaterThan(0);
    for (const [officeSlug, serviceSlug] of links) {
      expect(offices.has(officeSlug), officeSlug).toBe(true);
      expect(services.has(serviceSlug), serviceSlug).toBe(true);
    }
  });

  it("memberi setiap layanan minimal satu kantor", () => {
    const linked = new Set(seededLinks().map(([, serviceSlug]) => serviceSlug));
    for (const service of SERVICES) {
      expect(linked.has(service.slug), service.slug).toBe(true);
    }
  });

  it("tidak mendaftarkan slug kantor ganda", () => {
    const slugs = seededOfficeSlugs();
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("memakai batas laporan minimum yang sama dengan kode di semua definisi view", () => {
    const limits = [...sql.matchAll(/having count\(\*\) >= (\d+)/g)].map((m) =>
      Number(m[1]),
    );
    expect(limits.length).toBeGreaterThan(0);
    for (const limit of limits) expect(limit).toBe(MIN_REPORTS_FOR_STATS);
  });

  it("mencabut hak view statistik pada setiap migrasi yang membuatnya", () => {
    for (const [name, text] of migrations) {
      if (!/create view public\.office_service_stats/.test(text)) continue;
      expect(text, name).toMatch(
        /revoke all on table[\s\S]*public\.office_service_stats[\s\S]*from anon, authenticated/,
      );
    }
  });

  it("view terbaru menghitung selisih dari tarif resmi yang tersimpan", () => {
    const latest = [...migrations]
      .reverse()
      .find(([, text]) =>
        /create view public\.office_service_stats/.test(text),
      );
    expect(latest?.[1]).toContain("over_official_count");
    expect(latest?.[1]).toContain("official_fee_idr is not null");
  });

  it("memakai batas biaya dan durasi yang sama dengan kode", () => {
    expect(sql).toContain(`paid_amount_idr between 0 and ${MAX_PAID_IDR}`);
    expect(sql).toContain(
      `duration_minutes between 1 and ${MAX_DURATION_MINUTES}`,
    );
  });

  it("mengaktifkan RLS pada semua tabel", () => {
    for (const table of TABLES) {
      expect(sql).toContain(
        `alter table public.${table} enable row level security`,
      );
    }
  });

  it("mencabut hak anon dan authenticated, termasuk pada view statistik", () => {
    const revoke = sql.split("revoke all on table")[1]?.split(";")[0] ?? "";
    for (const name of [...TABLES, "office_service_stats"]) {
      expect(revoke).toContain(`public.${name}`);
    }
    expect(revoke).toContain("from anon, authenticated");
  });

  it("tidak membuat kebijakan akses publik", () => {
    expect(sql).not.toMatch(/create policy/i);
  });

  it("memberi hak hanya kepada service_role", () => {
    const code = sql.replace(/--.*$/gm, "");
    const grants = [...code.matchAll(/\bgrant\s[^;]*?\sto\s+([a-z_, ]+);/gi)];
    expect(grants.length).toBeGreaterThan(0);
    for (const grant of grants) {
      expect(grant[1]?.trim(), grant[0]).toBe("service_role");
    }
  });

  it("membuat view statistik dengan security_invoker", () => {
    expect(sql).toContain("with (security_invoker = true)");
  });
});
