# Servilens

**Ukur seberapa jernih layanan publik di kotamu.**

Servilens adalah aplikasi web yang membandingkan **aturan resmi** layanan publik (biaya, dokumen, waktu proses) dengan **pengalaman nyata warga** yang baru saja mengurusnya. Selisih keduanya diubah menjadi **Indeks Kejernihan**: skor tinggi berarti praktik di lapangan dekat dengan aturan, skor rendah berarti keruh.

Karya **Tim Pemula Coding** untuk Web Application Competition **Techcomfest 2027**, Sub-Tema 1 (Smart Governance and Public Service), SDG 16.

> Servilens adalah karya mahasiswa. Ini **bukan** situs resmi pemerintah dan tidak mewakili instansi mana pun.

## Tautan

| Apa               | Alamat                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| Aplikasi (online) | [servilens.pemulacodingteam.workers.dev](https://servilens.pemulacodingteam.workers.dev) |
| Kode sumber       | Repositori ini (satu repositori untuk seluruh aplikasi)                                  |

## Tim

**Tim Pemula Coding**, peserta Web Application Competition Techcomfest 2027:

- Muhammad Alden Prabaswara
- Muhammad Rifki Akbar
- Arif Bintang Haditama

## Daftar isi

- [Tim](#tim)
- [Ringkasan untuk juri](#ringkasan-untuk-juri)
- [Filosofi nama](#filosofi-nama)
- [Tema dan solusi](#tema-dan-solusi)
- [Fitur](#fitur)
- [Cara mencoba](#cara-mencoba)
- [Desain UI dan UX](#desain-ui-dan-ux)
- [Teknologi](#teknologi)
- [Privasi dan prinsip data](#privasi-dan-prinsip-data)
- [Keamanan](#keamanan)
- [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri)
- [Menyiapkan basis data](#menyiapkan-basis-data)
- [Memeriksa kualitas kode](#memeriksa-kualitas-kode)
- [Deploy](#deploy)
- [Struktur folder](#struktur-folder)
- [Dokumentasi lain](#dokumentasi-lain)
- [Penggunaan AI](#penggunaan-ai)
- [Batasan desain](#batasan-desain)
- [Hak cipta](#hak-cipta)

## Ringkasan untuk juri

| Kriteria penilaian         | Jawaban Servilens                                                                                                                                      | Lihat                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| Kesesuaian tema dan solusi | Sub-Tema 1 dan SDG 16. Warga tahu biaya resmi sebelum datang, dan kantor bisa dibandingkan lewat Indeks Kejernihan.                                    | [Tema dan solusi](#tema-dan-solusi)      |
| Fungsionalitas dan kinerja | Katalog enam layanan, form laporan tanpa akun, indeks per kantor, panel admin, dan perlindungan dari laporan palsu. Halaman publik dirender di server. | [Fitur](#fitur), [Teknologi](#teknologi) |
| Desain UI/UX dan estetika  | Satu warna utama, token desain, navigasi berbeda untuk HP dan desktop, aksesibilitas, dan gerak yang bisa dimatikan.                                   | [Desain UI dan UX](#desain-ui-dan-ux)    |
| Demo video                 | Dikumpulkan lewat website Techcomfest bersama tautan aplikasi dan repositori ini.                                                                      | [Cara mencoba](#cara-mencoba)            |

Kesesuaian dengan ketentuan karya:

- **Orisinal dan bukan template.** Seluruh tampilan, logika, dan data dibuat tim di atas Next.js. Tidak memakai website builder.
- **Aset sendiri.** Logo, ilustrasi, dan font disediakan tim (lihat [`public/images/README.md`](public/images/README.md)).
- **Tanpa unsur SARA, pornografi, atau promosi.** Servilens tidak menyebut merek dan tidak menjual apa pun.
- **Satu repositori.** Aplikasi, basis data (migrasi), dan dokumentasi ada di sini.

## Filosofi nama

**Servilens** adalah gabungan dua kata: **servis** dan **lensa**.

- **Servis** adalah layanan publik, hal-hal yang diurus warga setiap hari: SIM, kartu keluarga, SKCK, KTP-el. Layanan yang baik semestinya mudah dipahami sebelum didatangi.
- **Lensa** adalah alat untuk melihat dengan jelas. Lensa tidak mengubah apa yang ada di depannya, tetapi membuat yang buram menjadi terang dan yang jauh menjadi dekat.

Servilens bekerja seperti lensa itu. Ia tidak menghakimi siapa pun. Ia hanya menaruh dua gambar berdampingan, **aturan resmi** dan **pengalaman warga**, lalu memperlihatkan selisihnya.

Karena itu skornya bernama **Indeks Kejernihan**. Seperti air, layanan bisa **jernih** (praktik di lapangan sama dengan aturan), **agak keruh**, atau **keruh**. Pilihan kata ini sejalan dengan tema lomba, "Dive into the Ultimate Tech Core of Digital Innovation": menyelam sampai ke inti layanan publik, dengan lensa yang membuat dasarnya terlihat.

## Tema dan solusi

| Hal                  | Isi                                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Sub-tema             | Sub-Tema 1: Smart Governance and Public Service (Web Innovation for Efficient and Transparent Public Services)    |
| SDG terkait          | SDG 16, Peace, Justice, and Strong Institutions (target 16.6 institusi yang transparan dan 16.10 akses informasi) |
| Fokus yang dijawab   | Transparansi, akuntabilitas, dan efisiensi pelayanan publik                                                       |
| Wilayah              | Malang Raya: Kota Malang, Kabupaten Malang, dan Kota Batu (9 kantor)                                              |
| Layanan yang dicakup | Perpanjangan SIM, Kartu Keluarga, SKCK, KTP Elektronik, Akta Kelahiran, Surat Keterangan Pindah                   |

**Masalahnya.** Warga sering tiba di loket tanpa tahu biaya resmi, lama proses yang wajar, dan dokumen yang harus dibawa. Tanpa pembanding, selisih biaya sulit disadari, dan tidak ada data antarkantor.

**Solusinya.** Servilens menyatukan tiga hal di satu tempat:

1. **Aturan resmi** lengkap dengan sumber dan tanggal tinjau.
2. **Laporan pengalaman warga** tanpa akun dan tanpa data pribadi.
3. **Indeks Kejernihan** per kantor, per layanan, dan per keperluan.

**Dampaknya.**

- Warga datang dengan informasi yang benar, sehingga lebih sulit dirugikan oleh ketidaktahuan.
- Pengelola dan publik punya data pembanding antarkantor, bukan sekadar kesan.
- Indeks hanya menilai kantor dan layanan, bukan individu, dan baru tampil bila ada cukup laporan, sehingga tidak menuduh berdasarkan satu cerita.

**Kebaruan.** Aturan resmi dan pengalaman warga biasanya berada di tempat yang berbeda. Servilens mempertemukan keduanya dan menyajikan selisihnya sebagai indeks yang mudah dibaca.

## Fitur

Semua fitur di bawah sudah ada di dalam kode, dan logika intinya dilengkapi tes otomatis (Vitest). Daftar lengkap dengan berkas dan tesnya ada di [`docs/FEATURE-CHECKLIST.md`](docs/FEATURE-CHECKLIST.md).

| Fitur                      | Yang bisa dilakukan                                                                                                                         | Halaman             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Katalog layanan            | Melihat biaya resmi, dokumen, estimasi waktu, dan sumber aturan beserta tanggal tinjau untuk enam layanan                                   | `/layanan`          |
| Cek biaya instan           | Mengetik biaya yang diminta petugas lalu langsung melihat sesuai atau di atas tarif resmi. Dihitung di perangkat, tanpa akun                | `/layanan/[slug]`   |
| Daftar dokumen             | Dokumen yang harus dibawa bisa dicentang (tersimpan di perangkat) dan dicetak                                                               | `/layanan/[slug]`   |
| Jalur tindak lanjut        | Kanal pengaduan resmi (Dumas Presisi Polri, Halo Dukcapil, SP4N-LAPOR!, Ombudsman). Servilens tidak meneruskan laporan ke instansi          | `/layanan/[slug]`   |
| Laporan pengalaman         | Mengirim biaya yang dibayar, lama proses, dan kantor tanpa akun, dengan anti-spam Turnstile, validasi di server, dan batas jumlah laporan   | `/lapor`            |
| Draf laporan               | Isian tersimpan di perangkat dan tidak hilang saat halaman dimuat ulang atau pindah menu                                                    | `/lapor`            |
| Indeks Kejernihan          | Skor per kantor, layanan, dan keperluan, tampil bila ada minimal 5 laporan yang disetujui. Sebelum itu hanya tahap kasar tanpa angka        | `/indeks`           |
| Dashboard statistik        | Kartu ringkasan, gauge skor, grafik blok interaktif (urutkan, keyboard, unduh CSV), heatmap per kantor, donat sebaran, dan kartu per kantor | `/indeks`           |
| Halaman per kantor         | Indeks satu kantor dengan alamat sendiri dan tombol Bagikan                                                                                 | `/indeks/[kantor]`  |
| Label tingkat data         | Setiap skor diberi tingkat data awal, cukup, atau kuat sesuai jumlah laporan                                                                | `/indeks`           |
| Perlindungan laporan palsu | Pemeriksaan kewajaran angka, penahanan lonjakan laporan, batas per jaringan, dan moderasi admin dengan jejak audit                          | server dan `/admin` |
| Moderasi admin             | Menyetujui atau menolak laporan ditahan, mengaktifkan atau menonaktifkan kantor, dan melihat riwayat audit                                  | `/admin`            |

## Cara mencoba

Alur singkat dari sisi warga, sekitar lima menit:

1. Buka [aplikasi](https://servilens.pemulacodingteam.workers.dev). Baca bagian **Masalah** dan **Cara kerja** di beranda.
2. Buka **Layanan**, pilih satu layanan (misalnya KTP Elektronik). Lihat biaya resmi, sumber, dan tanggal tinjau.
3. Di halaman layanan, coba **Cek biaya**, centang **Daftar dokumen**, dan lihat **Jalur tindak lanjut**.
4. Buka **Lapor** untuk melihat form tiga isian tanpa akun.
5. Buka **Indeks** untuk melihat skor per kantor, tingkat data, dan halaman per kantor.

Pengelola masuk lewat `/admin/masuk` (khusus akun yang terdaftar).

## Desain UI dan UX

**Gagasan visual.** Antarmuka dibuat tenang dan mudah dibaca, seperti lensa yang bersih: latar terang, satu warna utama biru, dan warna hijau, kuning, merah yang hanya muncul sebagai makna (jernih, agak keruh, keruh), selalu disertai teks atau angka agar tidak bergantung pada warna saja.

**Pengalaman penggunaan.**

- **Tanpa akun untuk warga.** Dari beranda, satu tombol membawa langsung ke daftar layanan. Mengirim laporan hanya butuh tiga isian singkat.
- **Satu section, satu tugas.** Beranda mengalir dari masalah, cara kerja, lalu FAQ, dengan satu aksi utama di tiap bagian.
- **Dua kerangka sesuai perangkat.** Di desktop ada sidebar dengan tiga menu (Layanan, Lapor, Indeks). Di HP, sidebar diganti bilah navigasi tetap di bawah layar yang mudah dijangkau ibu jari.
- **Data dibaca bertahap.** Dashboard `/indeks` dimulai dari ringkasan, lalu kejernihan layanan, perbandingan kantor, dan rincian per kantor. Angka pada grafik selalu tersedia juga sebagai teks.
- **Gerak seperlunya.** Animasi membantu mata mengikuti data, hover hanya pada elemen yang bisa diklik, dan semuanya mati otomatis bila pengguna memilih "kurangi gerak".

**Konsistensi dan aksesibilitas.**

- Token desain bernama di `src/app/globals.css` untuk warna, radius, bayangan, dan ukuran teks. Aturannya ada di [`docs/DESIGN.md`](docs/DESIGN.md).
- Font Plus Jakarta Sans, teks tidak lebih kecil dari 12 piksel, kolom isian 16 piksel di HP supaya halaman tidak membesar sendiri.
- Kontras teks dihitung dengan rumus WCAG terhadap setiap latar terang, minimal 4,5 banding 1.
- Target sentuh utama sedikitnya 44 piksel di HP, fokus keyboard selalu terlihat, label dan pesan galat terhubung ke kolomnya.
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

**Teknik kinerja** (rincian di [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md)): gambar WebP dengan ruang dipesan dan lazy load, satu font variabel self-host dengan fallback berukuran sama, CSS disisipkan ke HTML, cache aset statis satu tahun, animasi masuk hanya `transform`, dan skrip pihak ketiga hanya di `/lapor`.

## Privasi dan prinsip data

- **Tidak ada data rekaan di katalog.** Ketentuan resmi diringkas dari sumber publik dan selalu disertai sumber, jenis sumber, dan tanggal tinjau. Angka laporan hanya berasal dari warga yang mengisi form.
- **Data contoh selalu berlabel.** Untuk penjurian lomba, indeks memuat data contoh dari `scripts/demo-data.sql` agar fitur terlihat berfungsi. Halaman `/indeks` dan halaman kantor menampilkan catatan "Data contoh" selama penanda di `src/config/demo-data.ts` aktif. Setelah lomba, data itu dihapus dengan `scripts/demo-data-cleanup.sql`.
- **Belum cukup data, belum ada skor.** Selama laporan belum mencapai batas minimal, halaman publik hanya menampilkan tahap kasar tanpa angka.
- **Pelapor tidak dikenali.** Tanpa akun, tanpa nama petugas, tanpa teks bebas. Alamat IP tidak disimpan mentah, hanya hash bergaram untuk membatasi jumlah laporan.
- **Tidak menilai individu.** Indeks hanya dihitung per kantor dan per layanan.

Kebijakan lengkap ada di halaman `/privasi`.

## Keamanan

Ringkasan, rincian lengkap di [`docs/SECURITY.md`](docs/SECURITY.md):

- Kunci rahasia hanya ada di sisi server dan GitHub Secrets.
- Browser tidak pernah berbicara langsung ke tabel. Semua akses data lewat server.
- Semua masukan divalidasi di server, tidak hanya di browser.
- Pembatas laju untuk laporan dan untuk masuk admin, dengan hash bergaram.
- Cookie sesi admin HttpOnly, berumur satu jam, dan dibatasi ke `/admin`.
- Header keamanan (CSP, HSTS, pembatas bingkai) dan `no-store` untuk halaman admin.
- Laporan yang tidak wajar atau datang bergelombang ditahan sampai ditinjau admin.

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

Skema ada di folder `supabase/migrations/`. Terapkan **berurutan** (menurut nama berkas) lewat Supabase CLI (`npx supabase db push`) atau SQL editor Supabase:

1. `20261124120000_init_schema.sql`
2. `20261125120000_report_official_fee_and_stats.sql`
3. `20261126120000_hardening_and_admin.sql`
4. `20261126130000_grant_service_role.sql`
5. `20261127120000_login_rate_limit_and_active_office.sql`
6. `20261128120000_malang_raya_and_civil_registry.sql`
7. `20261129120000_report_quarantine.sql`
8. `20261129130000_burst_quarantine.sql`
9. `20261130120000_report_progress_view.sql`

Akses data hanya lewat server (hak tabel dan fungsi hanya untuk `service_role`). Alasannya ada di [`docs/decisions/0001-akses-data-lewat-server.md`](docs/decisions/0001-akses-data-lewat-server.md).

Langkah membuat akun admin, mematikan pendaftaran publik, dan menyiapkan Turnstile ada di [`docs/OPERATIONS.md`](docs/OPERATIONS.md).

## Memeriksa kualitas kode

```bash
npm run verify:quick   # format, pemindai rahasia, typecheck, lint, tes
npm run verify         # semua di atas ditambah production build
npm run format         # merapikan kode dengan Prettier (menulis ulang berkas)
npm run check:links    # memeriksa tautan kanal pengaduan dan sumber (butuh internet)
npm run audit:deps     # audit dependensi (butuh internet)
```

Perintah lain: `npm run test` (hanya tes), `npm run lint`, `npm run typecheck`, `npm run preview` (build lalu jalan di runtime Workers lokal).

## Deploy

Deploy berjalan otomatis lewat **GitHub Actions** (`.github/workflows/deploy.yml`): setiap push ke cabang `main` menjalankan pemeriksaan, lalu build dan deploy ke Cloudflare Workers. Token Cloudflare dibaca dari GitHub Secrets dan tidak pernah ditulis di repositori.

Langkah pertama kali (secrets, Turnstile, domain) ada di [`docs/OPERATIONS.md`](docs/OPERATIONS.md). Perintah `npm run deploy` adalah jalur cadangan manual.

## Struktur folder

```text
src/
  app/            Halaman dan aksi server (beranda, layanan, lapor, indeks, admin)
  components/     Komponen tampilan (home, layout, app, admin, reports, ui)
  config/         Pengaturan situs, navigasi, aset, dan penanda data contoh
  content/        Data layanan resmi, kanal pengaduan, dan isi FAQ
  lib/            Logika: laporan, statistik, layanan, admin, keamanan, Supabase
supabase/
  migrations/     Skema basis data (terapkan berurutan)
docs/             PRD, daftar fitur, keamanan, operasional, desain, performa, uji manual
scripts/          Skrip verifikasi, pemindai rahasia, pemeriksa tautan, data contoh
public/           Logo dan ilustrasi (WebP)
```

## Dokumentasi lain

| Dokumen                                                  | Isi                                                  |
| -------------------------------------------------------- | ---------------------------------------------------- |
| [`docs/PRD.md`](docs/PRD.md)                             | Tujuan, ruang lingkup, kebutuhan, dan rumus indeks   |
| [`docs/FEATURE-CHECKLIST.md`](docs/FEATURE-CHECKLIST.md) | Daftar fitur beserta berkas dan tesnya               |
| [`docs/DESIGN.md`](docs/DESIGN.md)                       | Token desain, aturan tata letak, dan kerapian visual |
| [`docs/SECURITY.md`](docs/SECURITY.md)                   | Model akses, perlindungan, dan batas keamanan        |
| [`docs/OPERATIONS.md`](docs/OPERATIONS.md)               | Menyiapkan Supabase, Turnstile, admin, dan deploy    |
| [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md)             | Teknik kinerja, anggaran aset, dan cara mengukur     |
| [`docs/QA-UAT.md`](docs/QA-UAT.md)                       | Daftar uji manual di browser                         |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md)                 | Riwayat perubahan                                    |

## Penggunaan AI

Tim memakai AI sebagai alat bantu menulis dan meninjau kode, sesuai ketentuan lomba. Tim bertanggung jawab atas keamanan data pengguna, memahami bagian karya yang dibantu AI, dan dapat menunjukkan serta menjelaskan kode sumber saat verifikasi. Ilustrasi dibuat dengan prompt Gemini (lihat [`public/images/README.md`](public/images/README.md)).

## Batasan desain

- Laporan warga adalah **pengalaman**, bukan hasil pemeriksaan resmi. Indeks tidak menuduh individu dan tidak menggantikan proses pengaduan ke instansi.
- Laporan yang sengaja palsu tidak bisa dicegah sepenuhnya secara teknis karena laporan bersifat anonim. Dampaknya dikecilkan lewat batas minimal laporan, nilai tengah, pembatas per jaringan, Turnstile, penahanan angka tidak wajar, dan moderasi admin.
- Ketentuan layanan diringkas dari sumber publik pada tanggal tinjau yang tertera di tiap halaman. Untuk keputusan penting, warga diarahkan memeriksa ke instansi terkait.
- Servilens tidak meneruskan laporan ke instansi. Aplikasi hanya menunjukkan kanal pengaduan resmi.

## Hak cipta

Hak cipta 2026 Tim Pemula Coding. Seluruh hak dilindungi. Kode sumber dibuka untuk keperluan penjurian Techcomfest 2027.
