import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const quick = process.argv.includes("quick");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const scripts = pkg.scripts ?? {};

const stages = [
  { name: "Format check", script: "format:check" },
  { name: "Secret scan", script: "scan:secrets" },
  { name: "Typecheck", script: "typecheck" },
  { name: "Lint", script: "lint" },
  { name: "Unit tests", script: "test" },
  { name: "Production build", script: "build", skipInQuick: true },
];

const results = [];
let failed = false;

for (const stage of stages) {
  if (failed) {
    results.push({
      tahap: stage.name,
      status: "SKIPPED",
      detail: "tahap sebelumnya gagal",
    });
    continue;
  }

  if (quick && stage.skipInQuick) {
    results.push({
      tahap: stage.name,
      status: "SKIPPED",
      detail: "mode quick",
    });
    continue;
  }

  if (!scripts[stage.script]) {
    results.push({
      tahap: stage.name,
      status: "NOT CONFIGURED",
      detail: `script "${stage.script}" tidak ada`,
    });
    failed = true;
    continue;
  }

  console.log(`\n== ${stage.name}`);
  const run = spawnSync("npm", ["run", stage.script], {
    stdio: "inherit",
    shell: true,
  });

  if (run.status === 0) {
    results.push({ tahap: stage.name, status: "PASS", detail: "" });
  } else {
    results.push({
      tahap: stage.name,
      status: "FAIL",
      detail: `exit code ${run.status}`,
    });
    failed = true;
  }
}

console.log("\nHasil:");
console.table(results);
process.exit(failed ? 1 : 0);
