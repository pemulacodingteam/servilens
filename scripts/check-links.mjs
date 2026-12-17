import { readFileSync } from "node:fs";

// Memeriksa apakah tautan luar di data situs (kanal pengaduan dan sumber
// layanan) bisa dibuka. Dijalankan manual dari komputer Anda, sengaja bukan
// bagian dari `verify`: hasilnya bergantung pada jaringan dan situs pemerintah
// sering lambat atau memblokir pemeriksa otomatis.
//
// Efek samping: membuat permintaan GET ke situs luar. Tidak mengirim data
// apa pun, tidak mengubah berkas, tidak memakai rahasia.
// Kode keluar 1 hanya bila ada tautan berstatus FAIL (tidak ditemukan).

const SOURCE_FILES = [
  "src/content/complaint-channels.ts",
  "src/content/services.ts",
];
// Tautan WhatsApp butuh aplikasi, jadi tidak diperiksa di sini.
const SKIP_HOSTS = new Set(["wa.me"]);
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 4;
const BLOCKED_STATUSES = new Set([401, 403, 405, 429, 451]);

function collectUrls() {
  const urls = new Set();
  for (const file of SOURCE_FILES) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/https:\/\/[^\s"'`)<>]+/g)) {
      const url = match[0].replace(/[.,;]+$/, "");
      try {
        if (!SKIP_HOSTS.has(new URL(url).hostname)) urls.add(url);
      } catch {
        // Bukan alamat yang valid, dilewati.
      }
    }
  }
  return [...urls].sort();
}

async function request(url) {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; ServilensLinkCheck/1.0)",
      accept: "text/html,application/pdf,*/*",
    },
  });
  await response.body?.cancel();
  return response;
}

function describeError(error) {
  const cause = error instanceof Error ? error.cause : undefined;
  const code =
    cause && typeof cause === "object" && "code" in cause
      ? String(cause.code)
      : "";
  const name = error instanceof Error ? error.name : "";
  return { code, name };
}

// Alamat yang sama dengan atau tanpa "www.". Banyak situs pemerintah hanya
// punya salah satunya.
function alternateUrl(url) {
  const alternate = new URL(url);
  alternate.hostname = alternate.hostname.startsWith("www.")
    ? alternate.hostname.slice(4)
    : `www.${alternate.hostname}`;
  return alternate.toString();
}

async function checkOne(url) {
  try {
    const response = await request(url);
    if (response.ok) return { status: "PASS", detail: String(response.status) };
    if (BLOCKED_STATUSES.has(response.status)) {
      return {
        status: "WARN",
        detail: `${response.status}, kemungkinan memblokir pemeriksa otomatis. Buka manual di browser.`,
      };
    }
    if (response.status === 404 || response.status === 410) {
      return {
        status: "FAIL",
        detail: `${response.status}, halaman tidak ada`,
      };
    }
    return { status: "WARN", detail: `${response.status}, cek manual` };
  } catch (error) {
    const { code, name } = describeError(error);
    if (code === "ENOTFOUND") {
      let hint = "";
      try {
        const alternate = alternateUrl(url);
        const retry = await request(alternate);
        if (retry.ok) hint = ` Alamat ini terbuka: ${alternate}`;
      } catch {
        // Alternatif juga tidak terbuka.
      }
      return {
        status: "FAIL",
        detail: `alamat tidak ditemukan (DNS).${hint}`,
      };
    }
    if (code === "ECONNREFUSED") {
      return { status: "FAIL", detail: "koneksi ditolak" };
    }
    if (name === "TimeoutError" || name === "AbortError") {
      return {
        status: "WARN",
        detail: `tidak merespons dalam ${TIMEOUT_MS / 1000} detik, cek manual`,
      };
    }
    if (code === "EAI_AGAIN") {
      return { status: "WARN", detail: "DNS sementara gagal, cek koneksi" };
    }
    return {
      status: "WARN",
      detail: `galat jaringan ${code || name || "tidak dikenal"}, cek manual di browser`,
    };
  }
}

async function main() {
  const urls = collectUrls();
  console.log(
    `Memeriksa ${urls.length} tautan luar (maks ${CONCURRENCY} sekaligus)...\n`,
  );

  const results = [];
  let next = 0;

  async function worker() {
    while (next < urls.length) {
      const url = urls[next];
      next += 1;
      const result = await checkOne(url);
      results.push(result);
      console.log(`${result.status}  ${url}\n      ${result.detail}`);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const count = (status) => results.filter((r) => r.status === status).length;
  console.log(
    `\nHasil: PASS ${count("PASS")}, WARN ${count("WARN")}, FAIL ${count("FAIL")}`,
  );
  console.log(
    "WARN artinya belum pasti rusak: buka tautannya manual di browser.",
  );
  if (count("FAIL") > 0) process.exitCode = 1;
}

await main();
