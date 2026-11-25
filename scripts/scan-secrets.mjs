import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const SKIP_DIRS = new Set([
  ".git",
  ".next",
  ".open-next",
  ".wrangler",
  "node_modules",
  "coverage",
]);
const SKIP_FILES = new Set(["package-lock.json", ".env.example"]);
const SCANNED_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".mjs",
  ".js",
  ".json",
  ".jsonc",
  ".yml",
  ".yaml",
  ".md",
  ".sql",
  ".html",
  ".css",
  ".toml",
  ".txt",
]);
const MAX_BYTES = 2 * 1024 * 1024;

// Nilai tidak pernah dicetak, hanya nama aturan, berkas, dan nomor baris.
const RULES = [
  { name: "kunci rahasia Supabase", pattern: /sb_secret_[A-Za-z0-9_-]{10,}/ },
  {
    name: "kunci privat",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
  },
  {
    name: "JWT (mungkin service_role)",
    pattern: /eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/,
  },
  {
    name: "rahasia server tertulis di berkas",
    pattern:
      /(?:SUPABASE_SECRET_KEY|TURNSTILE_SECRET_KEY|RATE_LIMIT_SALT|CLOUDFLARE_API_TOKEN)\s*(?:=\s*["']?|:\s*["'])[A-Za-z0-9_-]{16,}/,
    // Nilai palsu pada fixture tes memang berbentuk begini.
    skipInTests: true,
  },
];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(join(dir, entry.name));
    } else if (entry.isFile() && !SKIP_FILES.has(entry.name)) {
      yield join(dir, entry.name);
    }
  }
}

function extensionOf(path) {
  const dot = path.lastIndexOf(".");
  return dot === -1 ? "" : path.slice(dot);
}

const findings = [];
let scanned = 0;

for (const file of walk(ROOT)) {
  if (!SCANNED_EXTENSIONS.has(extensionOf(file))) continue;
  if (statSync(file).size > MAX_BYTES) continue;
  scanned += 1;

  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const rule of RULES) {
      if (rule.skipInTests && file.endsWith(".test.ts")) continue;
      if (rule.pattern.test(line)) {
        findings.push({
          aturan: rule.name,
          berkas: relative(ROOT, file),
          baris: index + 1,
        });
      }
    }
  });
}

console.log(`Berkas dipindai: ${scanned}`);
if (findings.length === 0) {
  console.log("PASS: tidak ada pola rahasia ditemukan.");
  process.exit(0);
}

console.table(findings);
console.error(
  "FAIL: pola rahasia ditemukan. Cabut dan ganti kunci yang terlanjur tertulis, lalu hapus dari berkas.",
);
process.exit(1);
