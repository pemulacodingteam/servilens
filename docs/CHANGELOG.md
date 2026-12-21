# Changelog

Riwayat perubahan Servilens, dikelompokkan per tahap pengerjaan.

## Kontras motif dan garis section Masalah (21 Desember 2026)

- Titik diperbesar dan diperterang, garis pemisah daftar memakai putih 25% agar terlihat di atas hitam. Pemeriksaan executable belum dijalankan.

## Lebar kanvas Cara kerja disamakan (21 Desember 2026)

- Kanvas biru langkah 2 sebelumnya lebih sempit karena menempati kolom teks setelah urutannya dibalik. Lebar kolom baris itu kini ikut dibalik. Pemeriksaan executable belum dijalankan.

## Latar section Masalah hitam polos (21 Desember 2026)

- Gambar latar bernuansa biru di bagian Masalah diganti warna hitam polos agar tampilan lebih bersih. `pattern-section-dark.webp` dan entri `ART.patternDark` dihapus. Ditambahkan motif titik tipis (CSS) di sudut kanan atas, hanya di ruang padding sehingga tidak berada di belakang teks. Pemeriksaan executable belum dijalankan.

## Perbaikan temuan audit TrueSpec (17 Desember 2026)

- **Cache aset build.** `public/_headers` kini memberi `Cache-Control: public, max-age=31536000, immutable` untuk `/_next/static/*` (skrip dan font ber-hash). Sebelumnya hanya 8 dari 21 aset statis (desktop) dan 3 dari 16 (HP) yang punya header cache.
- **Header.** `poweredByHeader: false` menghapus `X-Powered-By: Next.js`. Permintaan http (header `X-Forwarded-Proto: http`) dialihkan permanen ke alamat https situs.
- **Canonical.** `alternates.canonical = "./"` di layout akar, sehingga setiap halaman (termasuk `/layanan/[slug]`) menunjuk ke dirinya sendiri. Alamat dasar kini lewat `getSiteUrl()` (`src/lib/site-url.ts`) yang punya cadangan produksi, bukan localhost.
- **Data terstruktur.** JSON-LD `Organization` dan `WebSite` di beranda (`src/lib/seo/structured-data.ts`), hanya berisi fakta yang sudah tampil di situs.
- **llms.txt.** Rute `/llms.txt` (`src/app/llms.txt/route.ts`) berisi ringkasan situs dan tautan halaman serta layanan, dibangun dari data situs sendiri.
- **Aksesibilitas.** Tautan "Lewati ke konten" juga ada di beranda (`SkipLink`, dipakai bersama kerangka aplikasi). Angka 01 sampai 03 di bagian Masalah memakai token baru `on-dark-faint` (#8a8a94, 6,2:1 di atas hitam) menggantikan `ink-faint` (3,5:1). Aturan `prefers-reduced-motion: reduce` dipindah ke tingkat atas CSS (di luar `@layer`) dan ikut mematikan `scroll-behavior`. Perilaku animasi dan tampilan lain tidak berubah.
- **Kontak.** `SITE.contactEmail` (kosong sampai diisi) memunculkan tautan surel di footer, `contactPoint` di JSON-LD, dan baris kontak di llms.txt.
- **Belum diubah.** CSP masih memakai `'unsafe-inline'` untuk skrip (lihat `docs/SECURITY.md`): menghapusnya butuh nonce lewat `proxy.ts` di OpenNext Cloudflare dan perlu keputusan pemilik.

## Animasi pemindai biaya di hero

- Kartu "Biaya resmi menurut peraturan" di hero kini punya lapisan animasi Lottie: lensa turun melewati tiap baris layanan, baris yang diperiksa disorot, kotak periksa kosong di kanannya berganti centang biru, lalu putaran mulai lagi tanpa lompatan (6 detik, 30 fps). Animasi hanya hiasan: daftar dan harga tetap HTML asli dari data layanan, jadi tidak ada angka atau data contoh baru.
- Kartu hero murni peraga: barisnya bukan tautan ke halaman layanan (tanpa hover, tanpa fokus keyboard). Ajakan di hero hanya dua tombol di atasnya.
- Dua varian animasi mengikuti tata letak baris: `pemindai-biaya.json` (nama dan harga sejajar, kartu selebar `@sm` ke atas, baris 60 px) dan `pemindai-biaya-hp.json` (bertumpuk di HP, baris 72 px). Keduanya dibuat dari `scripts/build-lottie.mjs`, sekitar 24 KB per berkas. Varian yang tidak dipakai disembunyikan CSS sehingga tidak diunduh.
- Animasi berpatokan pada tepi kanan daftar dan dipangkas oleh induknya, jadi tidak bergantung pada lebar kartu. Sorotan baris sengaja dilebarkan melewati kedua tepi tanpa garis tepi, supaya pas selebar baris berapa pun dan tidak ada sisi yang terpotong. Geometri ada di `src/config/hero-scan.ts` dan dijaga tes.
- Bila tinggi daftar meleset dari yang digambar animasi (nama membungkus di layar sangat sempit, teks diperbesar), lapisan menyembunyikan diri dan kartu tampil statis, bukan sorotan yang meleset dari barisnya.
- Karena hero ada di layar pertama, unduhan animasi ditunda sampai halaman selesai dimuat dan peramban senggang, supaya tidak bersaing dengan LCP.
- `ASSET_VERSION` dinaikkan ke `20261204`. Nama berkas `pemindai-biaya.json` dipakai ulang dengan isi baru, dan `/lottie/*` di-cache setahun `immutable`, jadi tanpa kenaikan ini peramban tetap memakai animasi versi lama.
- Siklus unduh dan putar dipindah dari `LottieStage` ke hook `useLottiePlayer` agar dipakai bersama `LottieOverlay` (lapisan hero). Perilaku "Cara kerja" tidak berubah.

## Animasi Lottie di "Cara kerja"

- Tiga kartu contoh di bagian Cara kerja diganti animasi Lottie yang berputar mulus. Tiap animasi menggambarkan kegiatannya: halaman layanan menampilkan dokumen, biaya, waktu, dan sumber satu per satu; form laporan terisi lalu dikirim tanpa akun; laporan terkumpul, syarat terpenuhi, indeks tampil. Teks memakai font situs dan tidak memuat angka contoh (satu-satunya angka adalah syarat minimal laporan, dijaga tes).
- Berkas ada di `public/lottie/*.json` dan dibuat dari `scripts/build-lottie.mjs`, dengan warna dan ukuran mengikuti token situs. Mengubah tampilan cukup di skrip lalu `node scripts/build-lottie.mjs`.
- Pemutarnya buatan sendiri (`src/components/ui/lottie/`), bukan `lottie-web`, karena anggaran kinerja beranda melarang pustaka tambahan. Tidak ada dependensi baru dan `package-lock.json` tidak berubah.
- Kartu statis lama tetap ada di HTML sebagai cadangan: tampil sebelum animasi siap, bila JavaScript mati, atau bila berkas gagal dimuat. Ruang animasi dipesan lewat `aspect-ratio`, jadi tidak ada pergeseran tata letak.
- Animasi hanya diunduh saat mendekati layar, hanya berjalan saat terlihat dan tab aktif, dan menjadi satu bingkai diam bila pengunjung memilih "kurangi gerak".

## Data contoh untuk penjurian

- Halaman `/indeks` dan `/indeks/[kantor]` menampilkan catatan "Data contoh" selama penanda `DEMO_DATA_NOTICE.enabled` di `src/config/demo-data.ts` bernilai `true`. Penandanya statis, bukan deteksi dari basis data, sehingga tidak ada query atau migrasi tambahan dan label tetap tampil bila ada kegagalan.
- Data contoh dipasang dengan `scripts/demo-data.sql` dan dihapus dengan `scripts/demo-data-cleanup.sql`. Skrip pembersih hanya menghapus data contoh, laporan asli aman.
- Berkas bawaan `create-next-app` yang tidak dipakai dihapus dari `public/`.

## Aksesibilitas dan kinerja

- **Kontras warna.** Teks `app-primary` (#1f5eff) di atas latar `app-tint` (#e8eefb) hanya 4,40 banding 1, di bawah batas WCAG AA 4,5. Token baru `--color-app-primary-ink` (#1a4bd1, sekitar 6 banding 1 di semua latar terang) dipakai untuk semua teks biru di area aplikasi dan admin. `app-primary` tetap untuk latar tombol, garis, dan isian grafik. Token teks lain digelapkan sedikit dengan perhitungan yang sama: `app-muted` ke #5b6270, `ink-faint` ke #62626b, `ink-muted` ke #5f5f68, `warn` ke #a63f06, dan `app-success-text` ke #03684c. Semuanya minimal 4,9 banding 1 terhadap setiap latar terang.
- **Gerak masuk.** Animasi `rise` (halaman aplikasi) hanya memakai `transform`, tanpa opacity awal 0, seperti `rise-soft` di hero. Judul halaman terlihat sejak lukisan pertama dan tidak bergantung pada animasi. Tes `motion.test.ts` menjaga aturan ini.
- **CSS dan font.** CSS disisipkan ke HTML (`experimental.inlineCss`), font memakai `next/font/local` dengan subset latin dan fallback berukuran sama.
- **Cache aset.** `/brand/*` dan `/images/*` di-cache satu tahun, dengan versi aset di `src/config/assets.ts` untuk membuang cache lama.
- **Skrip pihak ketiga.** Turnstile hanya dimuat di `/lapor`, dengan `preconnect` dan ruang yang dipesan.

## Fitur warga

- **Cek biaya instan** di halaman layanan, dihitung di perangkat tanpa akun (`cost-check.ts`).
- **Daftar dokumen** yang bisa dicentang dan dicetak, tersimpan di perangkat (`checklist.ts`).
- **Jalur tindak lanjut resmi**: Dumas Presisi Polri, Halo Dukcapil, SP4N-LAPOR!, dan Ombudsman, bersumber dan dijaga tes (`complaint-channels.ts`, `complaint.test.ts`).
- **Halaman per kantor** (`/indeks/[kantor]`) dengan tombol Bagikan.
- **Progres menuju indeks**: kelompok yang mulai terisi tampil sebagai tahap kasar tanpa angka (migrasi `20261130120000_report_progress_view.sql`).
- **Draf form laporan** tersimpan di perangkat selama tujuh hari dan dihapus setelah terkirim.
- Bahasa di FAQ dan halaman privasi disederhanakan agar mudah dipahami warga.

## Kepercayaan data

- **Cek kewajaran angka.** Laporan dengan biaya jauh di atas tarif atau proses sangat lama berstatus ditahan dan tidak dihitung sampai admin menyetujui (migrasi `20261129120000_report_quarantine.sql`).
- **Karantina lonjakan.** Laporan ke kelompok yang sama ditahan bila lebih dari 3 dalam satu jam atau lebih dari 8 dalam 24 jam, dengan penguncian agar dua kiriman bersamaan tidak sama-sama lolos (migrasi `20261129130000_burst_quarantine.sql`).
- **Label tingkat data** (awal, cukup, kuat) di indeks, kartu kantor, dan kelompok.
- **Batas per jaringan per kelompok** tiga laporan per hari.
- **Penanda laporan ditahan** di navigasi admin.
- FAQ "Bagaimana kalau ada yang mengisi laporan palsu?" menjelaskan pendekatan berbasis pola, bukan laporan tunggal.

## Cakupan Malang Raya

- Kantor di Kota Malang, Kabupaten Malang, dan Kota Batu (9 kantor), serta tiga layanan kependudukan baru: KTP Elektronik, Akta Kelahiran, dan Surat Keterangan Pindah (migrasi `20261128120000_malang_raya_and_civil_registry.sql`). Katalog kini berisi enam layanan.

## Desain dan tampilan

- Area aplikasi untuk warga dipisah dari dashboard admin. Desktop memakai sidebar tiga menu, HP memakai bilah navigasi tetap di bawah layar.
- Token desain bernama untuk warna, radius, bayangan, jarak, dan tipografi di `src/app/globals.css`. Aturannya ada di `docs/DESIGN.md`.
- Tombol kembali di bilah atas hanya muncul di halaman detail, dan navigasi aplikasi tidak lagi mengarah ke beranda.
- Aset visual: latar section, stiker, dan ilustrasi layanan 2D flat yang seragam, semuanya WebP. Hero memakai latar putih dan kanvas biru gradien CSS.
- Dashboard `/indeks` tersusun dari ringkasan, kejernihan layanan, perbandingan kantor, dan rincian per kantor, dengan grafik blok interaktif (urutkan, keyboard, unduh CSV), heatmap, donat sebaran, dan cincin skor.
- Logo dengan sembilan kotak tepat di tengah lensa.

## Indeks, admin, dan keamanan

- **Indeks Kejernihan** dan halaman statistik publik. Skor kelompok adalah persen pelapor yang membayar tidak lebih dari tarif resmi, tampil bila ada minimal 5 laporan yang disetujui.
- **Panel admin**: moderasi laporan, aktif atau nonaktif kantor, dan riwayat audit dalam transaksi yang sama.
- **Pengerasan**: hak tabel dan fungsi hanya untuk `service_role`, pembatas laju laporan dan masuk admin dengan hash bergaram, cookie sesi admin HttpOnly berumur satu jam, CSP, HSTS, dan header keamanan.
- **Rantai pasok**: dependensi dipatok ke versi persis, pemindai rahasia, audit dependensi di CI, dan Dependabot.
- Verifikasi dua langkah untuk admin sengaja tidak dipakai (keputusan pemilik). Kata sandi panjang dan batas laju menjadi penjaga utama.
- Proteksi gambar (`ProtectedImage`) sebagai friksi UI, bukan jaminan.

## Deploy

- CI dan deploy lewat GitHub Actions ke Cloudflare Workers dengan OpenNext. Variabel publik ditulis di `wrangler.jsonc`, rahasia hanya sebagai Secret di Worker.
- Header keamanan dan `Cache-Control: no-store` untuk `/admin` ada di `next.config.ts`.

## Fondasi

- Landing page (masalah, cara kerja, FAQ), katalog layanan dengan sumber dan tanggal tinjau, skema basis data Supabase dengan migrasi, form laporan tanpa akun dengan validasi Zod di server dan anti-spam Turnstile, serta font Plus Jakarta Sans.
