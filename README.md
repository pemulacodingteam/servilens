# Servilens

**Ukur seberapa jernih layanan publik di kotamu.**

Servilens adalah aplikasi web yang membandingkan **aturan resmi** layanan publik (biaya, dokumen, waktu proses) dengan **pengalaman nyata warga** yang baru saja mengurusnya. Selisih antara keduanya diubah menjadi **Indeks Kejernihan**: skor tinggi berarti praktik di lapangan dekat dengan aturan, skor rendah berarti keruh.

Karya **Tim Pemula Coding** untuk Web Application Competition **Techcomfest 2027** (Sub-Tema 1, SDG 16: Lembaga yang kuat dan transparan).

> Servilens adalah karya mahasiswa. Ini **bukan** situs resmi pemerintah dan tidak mewakili instansi mana pun.

## Daftar isi

- [Masalah yang diselesaikan](#masalah-yang-diselesaikan)
- [Cara kerja](#cara-kerja)
- [Fitur](#fitur)
- [Halaman di aplikasi](#halaman-di-aplikasi)
- [Privasi dan prinsip data](#privasi-dan-prinsip-data)
- [Teknologi](#teknologi)
- [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri)
- [Menyiapkan basis data](#menyiapkan-basis-data)
- [Memeriksa kualitas kode](#memeriksa-kualitas-kode)
- [Deploy](#deploy)
- [Struktur folder](#struktur-folder)
- [Keamanan](#keamanan)
- [Dokumentasi lain](#dokumentasi-lain)
- [Status dan batasan](#status-dan-batasan)

## Masalah yang diselesaikan

Warga sering datang ke loket tanpa tahu tiga hal: berapa biaya resminya, berapa lama prosesnya, dan apakah pengalaman yang dialami itu wajar. Akibatnya:

- Biaya resmi tidak diketahui, sehingga selisih biaya sulit disadari.
- Waktu proses sulit dibandingkan dengan standar yang berlaku.
- Tidak ada data pembanding antar kantor.

Servilens menjawabnya dengan menaruh **aturan resmi** dan **laporan warga** berdampingan di satu tempat.

## Cara kerja

1. **Lihat aturan sebelum datang ke kantor.** Setiap layanan menampilkan daftar dokumen, biaya resmi, dan estimasi waktu, lengkap dengan sumber peraturan dan tanggal tinjaunya supaya bisa dicek sendiri.
2. **Laporkan pengalaman tanpa akun.** Setelah mengurus, warga mengisi tiga hal singkat: biaya yang benar-benar dibayar, lama proses, dan kantor tempat mengurus. Tidak ada nama, tidak ada nomor identitas, dan tidak ada teks bebas.
3. **Baca selisihnya sebagai indeks.** Sistem menghitung jarak antara aturan resmi dan laporan warga, per kantor dan per layanan. Indeks hanya tampil bila laporannya sudah cukup (minimal 5 laporan yang disetujui).

Layanan yang tersedia saat ini: **Perpanjangan SIM**, **Kartu Keluarga**, dan **SKCK**.

## Fitur

**Untuk warga (tanpa akun)**

- Katalog layanan dengan biaya resmi, dokumen, dan sumber aturan.
- Form laporan pengalaman yang dilindungi anti-spam (Cloudflare Turnstile) dan divalidasi di server.
- Halaman indeks dan statistik publik per kantor dan layanan.
- Halaman kebijakan privasi.

**Untuk pengelola (admin)**

- Moderasi laporan: tolak atau pulihkan laporan yang mencurigakan.
- Aktifkan atau nonaktifkan kantor.
- Riwayat audit: setiap perubahan tercatat dalam transaksi yang sama.

**Pengalaman penggunaan**

- Animasi halus di landing page dan FAQ, yang otomatis mati bila pengguna memilih "kurangi gerak" di perangkatnya.
- Tampilan responsif dan bisa dipakai dengan keyboard dan pembaca layar.
- Gambar publik dipasang dengan cara yang menyulitkan penyalinan sembarangan (hanya hambatan ringan, bukan jaminan).

## Halaman di aplikasi

| Alamat           | Isi                                           | Siapa yang boleh |
| ---------------- | --------------------------------------------- | ---------------- |
| `/`              | Landing page: masalah, cara kerja, FAQ        | Semua orang      |
| `/layanan`       | Daftar layanan publik                         | Semua orang      |
| `/layanan/[slug]` | Detail satu layanan: biaya, dokumen, sumber  | Semua orang      |
| `/lapor`         | Form laporan pengalaman                       | Semua orang      |
| `/indeks`        | Indeks Kejernihan per kantor dan layanan      | Semua orang      |
| `/privasi`       | Kebijakan privasi                             | Semua orang      |
| `/admin/masuk`   | Halaman masuk pengelola                       | Admin            |
| `/admin`         | Moderasi laporan, kantor, riwayat audit       | Admin            |

## Privasi dan prinsip data

- **Tidak ada data rekaan.** Ketentuan resmi diringkas dari sumber publik dan selalu disertai sumber, jenis sumber, dan tanggal tinjau. Angka laporan hanya berasal dari warga yang mengisi form.
- **Belum cukup data, belum ada skor.** Selama laporan belum mencapai batas minimal, halaman publik menyatakan data belum tersedia dan tidak menampilkan skor.
- **Pelapor tidak dikenali.** Tanpa akun, tanpa nama petugas, tanpa teks bebas. Alamat IP tidak disimpan mentah, hanya hash bergaram untuk membatasi jumlah laporan.
- **Tidak menilai individu.** Indeks hanya dihitung per kantor dan per layanan.

## Teknologi

| Bagian            | Yang dipakai                                          |
| ----------------- | ----------------------------------------------------- |
| Kerangka web      | Next.js (App Router) dan React                        |
| Bahasa            | TypeScript                                            |
| Tampilan          | Tailwind CSS v4, font Plus Jakarta Sans               |
| Basis data        | Supabase (PostgreSQL)                                 |
| Validasi          | Zod                                                   |
| Anti-spam         | Cloudflare Turnstile                                  |
| Hosting           | Cloudflare Workers lewat OpenNext                     |
| Tes               | Vitest                                                |
| CI dan deploy     | GitHub Actions                                        |

## Menjalankan di komputer sendiri

**Yang dibutuhkan:** Node.js 22 (sama dengan CI), npm, dan sebuah proyek Supabase.

```bash
# 1. Pasang dependensi sesuai kunci versi
npm ci

# 2. Salin contoh pengaturan lalu isi nilainya (lihat tabel di bawah)
cp .env.example .env.local        # di PowerShell: Copy-Item .env.example .env.local

# 3. Jalankan server pengembangan
npm run dev
```

Buka `http://localhost:3000`.

### Pengaturan (`.env.local`)

| Nama                                   | Fungsi                                                     | Publik? |
| -------------------------------------- | ---------------------------------------------------------- | ------- |
| `NEXT_PUBLIC_SITE_URL`                 | Alamat situs, untuk URL absolut di metadata dan gambar OG | Ya      |
| `NEXT_PUBLIC_SUPABASE_URL`             | Alamat proyek Supabase                                     | Ya      |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Kunci publik Supabase                                      | Ya      |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`       | Kunci situs Turnstile                                      | Ya      |
| `SUPABASE_SECRET_KEY`                  | Kunci rahasia Supabase, hanya dipakai server               | **Rahasia** |
| `TURNSTILE_SECRET_KEY`                 | Kunci rahasia Turnstile                                    | **Rahasia** |
| `RATE_LIMIT_SALT`                      | Garam acak (minimal 16 karakter) untuk hash pembatas laju  | **Rahasia** |

Jangan pernah meng-commit nilai asli, dan jangan memberi awalan `NEXT_PUBLIC_` pada kunci rahasia.

## Menyiapkan basis data

Skema ada di folder `supabase/migrations/`. Jalankan **berurutan** (menurut nama berkas) di SQL editor Supabase atau lewat Supabase CLI:

1. `20261124120000_init_schema.sql`
2. `20261125120000_report_official_fee_and_stats.sql`
3. `20261126120000_hardening_and_admin.sql`
4. `20261126130000_grant_service_role.sql`
5. `20261127120000_login_rate_limit_and_active_office.sql`

Akses data hanya lewat server (hak tabel dan fungsi hanya untuk `service_role`), alasannya ada di `docs/decisions/0001-akses-data-lewat-server.md`.

Langkah membuat akun admin, mematikan pendaftaran publik, dan menyiapkan Turnstile ada di [`docs/OPERATIONS.md`](docs/OPERATIONS.md).

## Memeriksa kualitas kode

```bash
npm run verify:quick   # format, pemindai rahasia, typecheck, lint, tes
npm run verify         # semua di atas ditambah production build
npm run format         # merapikan kode dengan Prettier (menulis ulang berkas)
npm run audit:deps     # audit dependensi (butuh internet)
```

Perintah lain: `npm run test` (hanya tes), `npm run lint`, `npm run typecheck`, `npm run preview` (build lalu jalan di runtime Workers lokal).

## Deploy

Deploy utama berjalan otomatis lewat **GitHub Actions** (`.github/workflows/deploy.yml`): setiap push ke cabang `main` menjalankan pemeriksaan, lalu build dan deploy ke Cloudflare Workers. Token Cloudflare dibaca dari GitHub Secrets, tidak pernah ditulis di repositori.

Langkah pertama kali (secrets, Turnstile, domain) ada di [`docs/OPERATIONS.md`](docs/OPERATIONS.md). Perintah `npm run deploy` hanya cadangan manual.

## Struktur folder

```text
src/
  app/            Halaman dan aksi server (beranda, layanan, lapor, indeks, admin)
  components/     Komponen tampilan (home, layout, app, admin, reports, ui)
  config/         Pengaturan situs dan navigasi
  content/        Data layanan resmi dan isi FAQ
  lib/            Logika: laporan, statistik, admin, keamanan, Supabase
supabase/
  migrations/     Skema basis data (jalankan berurutan)
docs/             PRD, checklist fitur, keamanan, operasional, performa, QA
design/           Referensi desain, tidak ikut build
scripts/          Skrip verifikasi dan pemindai rahasia
```

## Keamanan

Ringkasan, rincian lengkap di [`docs/SECURITY.md`](docs/SECURITY.md):

- Kunci rahasia hanya ada di sisi server dan GitHub Secrets.
- Semua masukan divalidasi di server, tidak hanya di browser.
- Pembatas laju untuk laporan dan untuk masuk admin, dengan hash bergaram.
- Cookie sesi admin HttpOnly, berumur satu jam, dan dibatasi ke `/admin`.
- Header keamanan (CSP, HSTS, pembatas bingkai) dan `no-store` untuk halaman admin.
- Admin masuk dengan email dan kata sandi. Verifikasi dua langkah sengaja tidak dipakai, jadi gunakan kata sandi yang panjang dan unik.

Ada penemuan celah keamanan? Mohon kabari tim lewat kanal resmi tim dan jangan dipublikasikan dulu.

## Dokumentasi lain

| Dokumen                                                | Isi                                          |
| ------------------------------------------------------ | -------------------------------------------- |
| [`docs/PRD.md`](docs/PRD.md)                           | Tujuan, ruang lingkup, dan kebutuhan         |
| [`docs/FEATURE-CHECKLIST.md`](docs/FEATURE-CHECKLIST.md) | Status implementasi dan verifikasi tiap fitur |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md)               | Riwayat perubahan                            |
| [`docs/SECURITY.md`](docs/SECURITY.md)                 | Model akses dan batas keamanan               |
| [`docs/OPERATIONS.md`](docs/OPERATIONS.md)             | Menyiapkan Supabase, Turnstile, dan deploy   |
| [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md)           | Target dan anggaran performa                 |
| [`docs/QA-UAT.md`](docs/QA-UAT.md)                     | Daftar uji manual                            |

## Status dan batasan

- Proyek ini dalam pengembangan untuk lomba. Status tiap fitur (sudah dibuat, sudah diuji) dicatat jujur di `docs/FEATURE-CHECKLIST.md`.
- Data ketentuan resmi perlu dicek ulang ke dokumen aslinya sebelum dipublikasikan.
- Rumus Indeks Kejernihan masih usulan dan belum disepakati (lihat `docs/PRD.md`).
- Laporan sengaja palsu tidak bisa dicegah sepenuhnya secara teknis. Batas minimal laporan per kelompok dan moderasi admin mengurangi dampaknya.
- Lisensi belum ditentukan.
