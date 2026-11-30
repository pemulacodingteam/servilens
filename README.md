# Servilens

**Ukur seberapa jernih layanan publik di kotamu.**

Servilens adalah aplikasi web yang membandingkan **aturan resmi** layanan publik (biaya, dokumen, waktu proses) dengan **pengalaman nyata warga** yang baru saja mengurusnya. Selisih antara keduanya diubah menjadi **Indeks Kejernihan**: skor tinggi berarti praktik di lapangan dekat dengan aturan, skor rendah berarti keruh.

Karya **Tim Pemula Coding** untuk Web Application Competition **Techcomfest 2027** (Sub-Tema 1, SDG 16: Lembaga yang kuat dan transparan).

> Servilens adalah karya mahasiswa. Ini **bukan** situs resmi pemerintah dan tidak mewakili instansi mana pun.

## Daftar isi

- [Filosofi nama](#filosofi-nama)
- [Tema dan solusi](#tema-dan-solusi)
- [Sejauh mana berfungsi](#sejauh-mana-berfungsi)
- [Desain UI dan UX](#desain-ui-dan-ux)
- [Teknologi](#teknologi)
- [Masalah yang diselesaikan](#masalah-yang-diselesaikan)
- [Cara kerja](#cara-kerja)
- [Halaman di aplikasi](#halaman-di-aplikasi)
- [Privasi dan prinsip data](#privasi-dan-prinsip-data)
- [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri)
- [Menyiapkan basis data](#menyiapkan-basis-data)
- [Memeriksa kualitas kode](#memeriksa-kualitas-kode)
- [Deploy](#deploy)
- [Struktur folder](#struktur-folder)
- [Keamanan](#keamanan)
- [Dokumentasi lain](#dokumentasi-lain)
- [Status dan batasan](#status-dan-batasan)

## Filosofi nama

**Servilens** adalah gabungan dua kata: **servis** dan **lensa**.

- **Servis** adalah layanan publik, hal-hal yang diurus warga setiap hari: SIM, kartu keluarga, SKCK, KTP-el. Layanan yang baik semestinya mudah dipahami sebelum didatangi.
- **Lensa** adalah alat untuk melihat dengan jelas. Lensa tidak mengubah apa yang ada di depannya, tetapi membuat yang buram menjadi terang dan yang jauh menjadi dekat.

Servilens bekerja seperti lensa itu. Ia tidak menghakimi siapa pun. Ia hanya menaruh dua gambar berdampingan, **aturan resmi** dan **pengalaman warga**, lalu memperlihatkan selisihnya.

Karena itu skornya bernama **Indeks Kejernihan**. Seperti air, layanan bisa **jernih** (praktik di lapangan sama dengan aturan), **agak keruh**, atau **keruh**. Pilihan kata ini sejalan dengan semangat Techcomfest 2027, "Dive into the Ultimate Tech Core of Digital Innovation": menyelam sampai ke inti layanan publik, dengan lensa yang membuat dasarnya terlihat.

## Tema dan solusi

| Hal                  | Isi                                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Sub-tema             | Sub-Tema 1: Smart Governance and Public Service (Web Innovation for Efficient and Transparent Public Services)    |
| SDG terkait          | SDG 16, Peace, Justice, and Strong Institutions (target 16.6 institusi yang transparan dan 16.10 akses informasi) |
| Fokus yang dijawab   | Transparansi, akuntabilitas, dan efisiensi pelayanan publik                                                       |
| Wilayah              | Malang Raya: Kota Malang, Kabupaten Malang, dan Kota Batu                                                         |
| Layanan yang dicakup | Perpanjangan SIM, Kartu Keluarga, SKCK, KTP Elektronik, Akta Kelahiran, Surat Keterangan Pindah                   |

**Masalahnya.** Warga sering tiba di loket tanpa tahu biaya resmi, lama proses yang wajar, dan dokumen yang harus dibawa. Tanpa pembanding, selisih biaya sulit disadari dan tidak ada data antar kantor.

**Solusinya.** Servilens menyatukan tiga hal di satu tempat: ketentuan resmi lengkap dengan sumber dan tanggal tinjau, laporan pengalaman warga tanpa akun, dan Indeks Kejernihan per kantor dan per layanan.

**Dampaknya.**

- Warga datang dengan informasi yang benar, sehingga lebih sulit dirugikan oleh ketidaktahuan.
- Pengelola dan publik punya data pembanding antar kantor, bukan sekadar kesan.
- Indeks hanya menilai kantor dan layanan, bukan individu, dan baru tampil bila ada cukup laporan, sehingga tidak menuduh berdasarkan satu cerita.

## Sejauh mana berfungsi

Semua fitur di bawah sudah dibangun di dalam kode dan dilengkapi tes otomatis (Vitest) untuk logika intinya. Status implementasi dan verifikasi tiap fitur dicatat apa adanya di [`docs/FEATURE-CHECKLIST.md`](docs/FEATURE-CHECKLIST.md).

| Fitur               | Yang bisa dilakukan                                                                                                                           | Halaman       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Katalog layanan     | Melihat biaya resmi, dokumen, estimasi waktu, dan sumber aturan beserta tanggal tinjau untuk enam layanan                                     | `/layanan`    |
| Laporan pengalaman  | Mengirim biaya yang dibayar, lama proses, dan kantor tanpa akun, dengan anti-spam Turnstile, validasi di server, dan batas 10 laporan per jam | `/lapor`      |
| Indeks Kejernihan   | Skor per kantor, layanan, dan keperluan, tampil bila ada minimal 5 laporan disetujui. Sebelum itu halaman menyatakan data belum tersedia      | `/indeks`     |
| Dashboard statistik | Kartu ringkasan, gauge skor, grafik blok interaktif (urutkan, keyboard, unduh CSV), heatmap per kantor, donat sebaran, dan kartu per kantor   | `/indeks`     |
| Moderasi admin      | Menolak atau memulihkan laporan, mengaktifkan atau menonaktifkan kantor, dan melihat riwayat audit                                            | `/admin`      |
| Perlindungan        | Hak basis data hanya untuk server, pembatas laju laporan dan login admin, CSP dan HSTS, cookie admin berumur satu jam                         | seluruh situs |
| Kinerja             | Gambar WebP dengan ruang dipesan dan lazy load, satu font variabel self-host, cache aset statis, skrip pihak ketiga hanya di `/lapor`         | seluruh situs |

Soal kinerja: angka Core Web Vitals belum diukur di hosting nyata, jadi README ini tidak mencantumkan skor. Target dan anggarannya ada di [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md).

## Desain UI dan UX

**Gagasan visual.** Antarmuka dibuat tenang dan mudah dibaca, seperti lensa yang bersih: latar terang, satu warna utama biru, dan warna hijau, kuning, merah yang hanya muncul sebagai makna (jernih, agak keruh, keruh), selalu disertai teks atau angka agar tidak bergantung pada warna saja.

**Pengalaman penggunaan.**

- **Tanpa akun untuk warga.** Dari landing page, satu tombol membawa langsung ke daftar layanan. Mengirim laporan hanya butuh tiga isian singkat.
- **Satu section, satu tugas.** Landing page mengalir dari masalah, cara kerja, lalu FAQ, dengan satu aksi utama di tiap bagian.
- **Dua kerangka yang sesuai perangkat.** Di desktop ada sidebar dengan tiga menu (Layanan, Lapor, Indeks). Di HP, sidebar diganti bilah navigasi tetap di bawah layar yang mudah dijangkau ibu jari.
- **Data dibaca bertahap.** Dashboard `/indeks` dimulai dari ringkasan, lalu kejernihan layanan, perbandingan kantor, dan rincian per kantor. Grafik dekoratif tidak menggantikan teks: angka yang sama selalu ada sebagai teks.
- **Gerak seperlunya.** Animasi grafik dan masuk halus membantu mata mengikuti data, hover hanya pada elemen yang bisa diklik, dan semuanya mati otomatis bila pengguna memilih "kurangi gerak".

**Konsistensi dan aksesibilitas.**

- Token desain bernama di `src/app/globals.css` untuk warna, radius, bayangan, dan ukuran teks. Aturannya di [`docs/DESIGN.md`](docs/DESIGN.md).
- Font Plus Jakarta Sans, teks tidak lebih kecil dari 12 piksel, kolom isian 16 piksel di HP supaya tidak memperbesar halaman sendiri.
- Target sentuh utama sedikitnya 44 piksel di HP, fokus keyboard selalu terlihat, struktur semantik dengan label dan pesan galat yang terhubung ke kolomnya.
- Tata letak responsif tanpa gulir horizontal di tingkat halaman, dari lebar 320 piksel sampai layar lebar.

## Teknologi

| Bagian        | Yang dipakai                            | Alasan dipilih                                                                   |
| ------------- | --------------------------------------- | -------------------------------------------------------------------------------- |
| Kerangka web  | Next.js (App Router) dan React          | Render di server untuk halaman publik yang cepat, aksi server untuk form laporan |
| Bahasa        | TypeScript                              | Tipe yang ketat mencegah kesalahan data pada angka biaya dan skor                |
| Tampilan      | Tailwind CSS v4, font Plus Jakarta Sans | Token desain konsisten dan ukuran CSS kecil                                      |
| Basis data    | Supabase (PostgreSQL)                   | Skema dan migrasi tertulis, hak akses dikunci ke server                          |
| Validasi      | Zod                                     | Satu skema untuk memeriksa masukan di batas server                               |
| Anti-spam     | Cloudflare Turnstile                    | Pengganti CAPTCHA yang tidak mengganggu pengguna                                 |
| Hosting       | Cloudflare Workers lewat OpenNext       | Dekat dengan pengguna dan biaya awal rendah                                      |
| Tes           | Vitest                                  | Menguji rumus indeks, validasi, dan aturan keamanan                              |
| CI dan deploy | GitHub Actions                          | Setiap push ke `main` diperiksa lalu dideploy otomatis                           |

Grafik dibuat dari SVG dan CSS tanpa pustaka grafik, sehingga tidak ada dependensi tambahan untuk visualisasi data.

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

Layanan yang tersedia saat ini: **Perpanjangan SIM**, **Kartu Keluarga**, **SKCK**, **KTP Elektronik**, **Akta Kelahiran**, dan **Surat Keterangan Pindah**, di Kota Malang, Kabupaten Malang, dan Kota Batu.

## Halaman di aplikasi

| Alamat            | Isi                                         | Siapa yang boleh |
| ----------------- | ------------------------------------------- | ---------------- |
| `/`               | Landing page: masalah, cara kerja, FAQ      | Semua orang      |
| `/layanan`        | Daftar layanan publik                       | Semua orang      |
| `/layanan/[slug]` | Detail satu layanan: biaya, dokumen, sumber | Semua orang      |
| `/lapor`          | Form laporan pengalaman                     | Semua orang      |
| `/indeks`         | Indeks Kejernihan per kantor dan layanan    | Semua orang      |
| `/privasi`        | Kebijakan privasi                           | Semua orang      |
| `/admin/masuk`    | Halaman masuk pengelola                     | Admin            |
| `/admin`          | Moderasi laporan, kantor, riwayat audit     | Admin            |

## Privasi dan prinsip data

- **Tidak ada data rekaan.** Ketentuan resmi diringkas dari sumber publik dan selalu disertai sumber, jenis sumber, dan tanggal tinjau. Angka laporan hanya berasal dari warga yang mengisi form.
- **Data contoh selalu berlabel.** Untuk penjurian lomba, indeks memuat data contoh dari `scripts/demo-data.sql` agar fitur terlihat berfungsi. Halaman `/indeks` dan halaman kantor menampilkan catatan "Data contoh" selama penanda di `src/config/demo-data.ts` aktif. Setelah lomba, data itu dihapus dengan `scripts/demo-data-cleanup.sql`.
- **Belum cukup data, belum ada skor.** Selama laporan belum mencapai batas minimal, halaman publik menyatakan data belum tersedia dan tidak menampilkan skor.
- **Pelapor tidak dikenali.** Tanpa akun, tanpa nama petugas, tanpa teks bebas. Alamat IP tidak disimpan mentah, hanya hash bergaram untuk membatasi jumlah laporan.
- **Tidak menilai individu.** Indeks hanya dihitung per kantor dan per layanan.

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

| Nama                                   | Fungsi                                                    | Publik?     |
| -------------------------------------- | --------------------------------------------------------- | ----------- |
| `NEXT_PUBLIC_SITE_URL`                 | Alamat situs, untuk URL absolut di metadata dan gambar OG | Ya          |
| `NEXT_PUBLIC_SUPABASE_URL`             | Alamat proyek Supabase                                    | Ya          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Kunci publik Supabase                                     | Ya          |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`       | Kunci situs Turnstile                                     | Ya          |
| `SUPABASE_SECRET_KEY`                  | Kunci rahasia Supabase, hanya dipakai server              | **Rahasia** |
| `TURNSTILE_SECRET_KEY`                 | Kunci rahasia Turnstile                                   | **Rahasia** |
| `RATE_LIMIT_SALT`                      | Garam acak (minimal 16 karakter) untuk hash pembatas laju | **Rahasia** |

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

| Dokumen                                                  | Isi                                           |
| -------------------------------------------------------- | --------------------------------------------- |
| [`docs/PRD.md`](docs/PRD.md)                             | Tujuan, ruang lingkup, dan kebutuhan          |
| [`docs/FEATURE-CHECKLIST.md`](docs/FEATURE-CHECKLIST.md) | Status implementasi dan verifikasi tiap fitur |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md)                 | Riwayat perubahan                             |
| [`docs/SECURITY.md`](docs/SECURITY.md)                   | Model akses dan batas keamanan                |
| [`docs/OPERATIONS.md`](docs/OPERATIONS.md)               | Menyiapkan Supabase, Turnstile, dan deploy    |
| [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md)             | Target dan anggaran performa                  |
| [`docs/QA-UAT.md`](docs/QA-UAT.md)                       | Daftar uji manual                             |

## Status dan batasan

- Proyek ini dalam pengembangan untuk lomba. Status tiap fitur (sudah dibuat, sudah diuji) dicatat jujur di `docs/FEATURE-CHECKLIST.md`.
- Data ketentuan resmi perlu dicek ulang ke dokumen aslinya sebelum dipublikasikan.
- Rumus Indeks Kejernihan masih usulan dan belum disepakati (lihat `docs/PRD.md`).
- Laporan sengaja palsu tidak bisa dicegah sepenuhnya secara teknis. Batas minimal laporan per kelompok dan moderasi admin mengurangi dampaknya.
- Lisensi belum ditentukan.
