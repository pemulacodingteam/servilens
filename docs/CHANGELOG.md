# Changelog

## Grafik dan gerak dashboard
- `/indeks`: skor kantor kini cincin SVG (`ScoreRing`) yang tergambar dari kosong sampai nilainya, angka di tengah naik bersamaan. Panel baru "Sebaran kantor menurut kategori" memakai bilah bersegmen (`SegmentedBar`) yang tumbuh dari kiri. Sebaran dihitung `countByBand`, selalu tiga pita berurutan.
- `/admin`: panel "Komposisi laporan" (disetujui dan ditolak) memakai `SegmentedBar` yang sama. Baris tabel masuk memudar berurutan (maksimal 12 langkah) dan memberi latar tipis saat hover.
- Kartu ringkasan dan kartu kantor: border dan bayangan berubah halus saat hover, tanpa transform karena `rise-in` memakai fill both.
- Warna semantik dipusatkan di `components/app/tone.ts` dan `components/stats/band-style.ts` (sebelumnya peta warna ada di dalam kartu kantor).
- Cincin dan bilah menunggu kartunya muncul (reveal). Mati total pada mode kurangi gerak. Cincin dekoratif, skor tetap dibaca lewat teks. Pengecualian performa `stroke-dashoffset` dicatat di `PERFORMANCE.md`.
- Tes baru: `countByBand`, keyframes `ring` dan `fade`, penjaga `ScoreRing` dan hover kartu. Tidak ada dependensi, skema, atau env baru.
- Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Animasi dashboard
- Bilah indeks per layanan tumbuh dari kiri (transform saja, bertahap per baris). Bila kartu menunggu reveal, animasi ditahan sampai kartu muncul.
- Angka skor dan ringkasan naik dari 0 (`CountUp`), nilai akhir tetap ada di HTML dan di teks pembaca layar.
- Kartu ringkasan dan judul halaman masuk berurutan, kartu kantor muncul saat digulir. Kerangka loading berdenyut halus.
- Berlaku di `/indeks` dan panel admin. Mati total pada mode kurangi gerak. Belum dicek di browser.

## Rapikan judul hero
- Judul hero lebih tebal (bold), tracking dilonggarkan, ukuran 40 sampai 60 px, lebar maksimal 920 px, dan `text-balance` supaya baris seimbang tanpa satu kata yatim. Paragraf memakai `text-pretty`. Tetap rata tengah. Belum dicek di browser.

## Animasi landing page dan FAQ
- Hero: urutan masuk (fade dan naik) per elemen, hanya CSS, sekali putar. Kartu layanan: panah bergeser dan berubah biru saat hover.
- Scroll reveal (`Reveal`) untuk judul dan isi bagian Masalah (stagger 90 ms), Cara kerja, dan FAQ. Elemen yang sudah terlihat saat dimuat tidak disembunyikan, dan tanpa JavaScript konten tetap tampil.
- FAQ diganti accordion tombol (`FaqAccordion`): buka tutup halus lewat `grid-template-rows` dan opacity, ikon plus berputar menjadi minus, `aria-expanded`, `aria-controls`, dan panel tertutup `inert`. Satu pertanyaan terbuka sekaligus, yang pertama terbuka awal.
- Tombol memberi umpan balik tekan (scale 0,98).
- Semua gerak mati lewat aturan `prefers-reduced-motion: reduce`. Tes baru `motion.test.ts`.
- Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Hapus MFA, proteksi gambar, dan standar performa
- Verifikasi dua langkah (TOTP) dihapus atas keputusan pemilik karena merepotkan. Rute `/admin/mfa`, panel pendaftaran, aksi MFA, skema dan aturan batas MFA dihapus. Sesi admin kini cukup email dan kata sandi, tetap wajib terdaftar di `admin_users`. Migrasi tidak diubah (ember `mfa-acct` tidak dipakai lagi dan tidak berbahaya).
- Proteksi gambar (Niconsite Image Access Protection Standard): komponen `ProtectedImage` dan `LazyProtectedImage` memakai `background-image` dengan `role="img"` dan `aria-label` (atau `aria-hidden` bila dekoratif), overlay transparan, `user-select: none`, `-webkit-user-drag: none`. Semua `next/image` dan `<img>` diganti. CSS global `img` ikut dimatikan drag dan seleksinya. Konteks menu tidak dimatikan.
- Performa (Niconsite Performance Standard): foto "Cara kerja" dan logo footer dimuat lazy lewat IntersectionObserver, ruang dipesan dengan `aspect-ratio`, format foto dialihkan ke WebP, `prefers-reduced-motion: reduce` dihormati, `preconnect` ke Turnstile hanya di `/lapor`, `public/_headers` untuk cache aset statis tanpa hash. Anggaran dan target di `docs/PERFORMANCE.md`.
- Tes baru: atribut gambar, larangan `<img>` dan `next/image` di luar komponen terlindungi, aturan CSS, header cache. Tes MFA dihapus dan diganti penjaga sesi.
- Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Penerapan Niconsite Security Standard
- Panel admin: verifikasi dua langkah TOTP (kemudian dihapus, lihat entri teratas).
- Masuk admin dibatasi laju per jaringan dan per akun (hash bergaram), diperiksa sebelum kata sandi. Verifikasi kode dibatasi per akun. Percobaan gagal dan ditolak dicatat ke log tanpa email, kata sandi, atau IP.
- Cookie sesi admin: Max-Age 3600 detik dan Path `/admin` (sebelumnya mengikuti bawaan pustaka, sekitar 400 hari).
- Migrasi kelima: tabel `rate_limit_hits`, fungsi `consume_rate_limit`, dan pemicu yang menolak laporan untuk kantor nonaktif. Hak hanya untuk `service_role`.
- `readClientIp` mengabaikan `x-forwarded-for` di produksi.
- `next.config.ts`: Content-Security-Policy produksi (masih dengan `'unsafe-inline'`, lihat `docs/SECURITY.md`) dan HSTS satu tahun dengan `includeSubDomains`.
- Dependensi dipatok ke versi persis (sebelumnya `^`). `package-lock.json` disesuaikan di entri akar saja.
- `scripts/scan-secrets.mjs` (`npm run scan:secrets`) ikut `verify:quick`. CI: job `audit`, checkout tanpa menyimpan kredensial. `.github/dependabot.yml` ditambahkan.
- Halaman `/privasi`, tautan di footer, dan entri sitemap.
- Tes baru: aturan batas, `consumeRateLimit`, masukan MFA, penjaga aal2 dan urutan batas laju, CSP dan HSTS, migrasi kelima.
- Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Langkah 7: siap deploy ke Cloudflare
- `.github/workflows/deploy.yml`: pada push ke `main`, job verify (`npm ci`, format check, typecheck, lint, tes) harus lulus dulu, lalu job deploy (OpenNext build dan deploy). Token Cloudflare hanya dari GitHub Secrets.
- `wrangler.jsonc`: blok `vars` berisi nilai publik Supabase (URL dan kunci publishable). Rahasia tidak pernah ditulis di file, diisi sebagai Secret di Worker.
- `npm run deploy` ditambahkan sebagai cadangan manual.
- `next.config.ts`: header keamanan (nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, HSTS) dan `Cache-Control: no-store` untuk `/admin`. CSP belum dipasang (perlu diuji dengan Turnstile).
- `sitemap.xml` kosong di produksi bila `NEXT_PUBLIC_SITE_URL` belum diisi, supaya tidak menerbitkan alamat localhost.
- Panduan deploy lengkap di `docs/OPERATIONS.md`, daftar uji produksi di `docs/QA-UAT.md`. Tes baru `deploy-config.test.ts` menjaga agar rahasia tidak masuk konfigurasi.

## Rombak tampilan: aplikasi untuk warga, dashboard untuk admin
- Alasan: halaman Layanan terbaca seperti dashboard analitik (empat kartu angka, tautan "Lihat daftar", "Soal sumber data"), padahal warga hanya ingin memilih layanan. Gaya dashboard sekarang khusus panel admin.
- `/layanan` dibuat berorientasi tugas: judul "Mau mengurus apa?", kolom pencarian (nama, cakupan, instansi), lalu kartu layanan yang seluruhnya bisa diklik dengan satu tujuan jelas ("Lihat syarat dan biaya"). Satu ajakan melapor di bawah. Kartu ringkasan cakupan dihapus.
- `ServiceCard` hanya menerima data ringkas (`ServiceListItem`), jadi dokumen dan sumber lengkap tidak ikut dikirim ke browser. Logika saring ada di `lib/services/list.ts` dan diuji.
- Fungsi `summarizeCatalog` dan tesnya dihapus karena tidak lagi dipakai (halaman tidak menampilkan ringkasan cakupan).
- Sidebar warga dirampingkan: daftar "Layanan tercakup" (duplikat daftar di halaman), kartu "Bukan situs resmi" (sudah ada label di bilah atas), dan tautan "Beranda situs" (duplikat "Beranda") dihapus. Footer sidebar berisi "Cara kerja" dan "Pertanyaan umum".
- Panel admin memakai tata letak dashboard: sidebar tetap di desktop (Laporan, Kantor, Riwayat, akun dan Keluar), bilah atas dengan tab geser di layar kecil.

## Perbaikan hak service_role
- Proyek Supabase dibuat dengan opsi "Grant API access to new tables automatically" mati, dan pemeriksaan `role_table_grants` menunjukkan `service_role` tidak punya SELECT, INSERT, UPDATE, DELETE. Migrasi keempat memberi hak itu hanya ke `service_role` (tujuh tabel dan view statistik, plus hak bawaan untuk tabel berikutnya). `anon` dan `authenticated` tetap tanpa hak.
- Tes lama "tidak ada grant" diganti menjadi "semua grant hanya ke service_role", dan ada tes baru untuk migrasi ini.

## Langkah 6: panel admin dan pengerasan keamanan
- Migrasi ketiga: hak bawaan objek baru dicabut dari anon dan authenticated, pemicu penjaga tanggal pengalaman (WIB, 365 hari), tabel `report_rate_limits`, `admin_users`, `admin_audit_log`, serta fungsi `consume_report_quota`, `moderate_report`, `set_office_active` yang hanya bisa dijalankan service_role.
- Pembatas laju: 10 laporan per jam per jaringan. Yang disimpan hanya hash SHA-256 bergaram dari IP (`RATE_LIMIT_SALT`). Gagal tertutup bila basis data galat.
- Panel admin di `/admin` (tidak ada di navigasi publik, tidak diindeks): masuk dengan Supabase Auth, daftar putih lewat `admin_users`, moderasi laporan (tolak dan pulihkan) dengan saringan dan halaman, kelola kantor, dan riwayat audit. Perubahan dan log audit satu transaksi.
- Setiap halaman dan aksi admin memeriksa sesi sendiri (dijaga tes statis). Cookie sesi HttpOnly, SameSite Lax, Secure di produksi. Pesan galat masuk sama untuk semua kegagalan.
- Tidak memakai `proxy.ts` untuk menyegarkan sesi karena dukungan runtime Node di OpenNext Cloudflare belum dipastikan. Konsekuensinya sesi admin berakhir sekitar satu jam dan perlu masuk lagi.
- `robots.txt` (menahan perayap dari `/admin`) dan `sitemap.xml` ditambahkan.
- Tes baru: pembatas laju, parameter dan masukan admin, penjaga akses, migrasi ketiga, konfigurasi masuk.

## Perapian navbar
- Navbar beranda kini hanya berisi bagian halaman (Masalah, Cara kerja, FAQ) plus satu tombol "Buka aplikasi". Layanan, Lapor, dan Indeks dihapus dari navbar karena sudah ada di dalam aplikasi.
- Tombol utama hero memakai label dan tujuan yang sama dengan tombol header ("Buka aplikasi"), diambil dari satu sumber (`APP_ENTRY`).
- Footer tetap memuat peta situs lengkap (`FOOTER_ITEMS`).

## Penerapan standar UI/UX
- Offset scroll: tinggi header jadi variabel `--header-h`, `scroll-padding-top` mengikutinya, dan bagian Masalah, Cara kerja, FAQ diberi `scroll-margin` sehingga judul bagian berhenti 24px di bawah header. Area aplikasi memakai tinggi bilah atas sendiri.
- Refresh dengan `#hash`: komponen `AnchorRealign` menyejajarkan ulang sekali setelah font siap, hanya bila pengunjung belum menggulir sendiri.
- `scrollbar-gutter: stable` mencegah halaman bergeser ke samping antar halaman. `data-scroll-behavior="smooth"` mengikuti anjuran Next.js supaya perpindahan halaman tidak menganimasikan scroll.
- Tautan header, menu mobile, dan footer memakai `Link` (sebelumnya `<a>` yang memuat ulang halaman). Tautan bagian halaman jadi `/#bagian` agar jalan dari halaman mana pun.
- Logo di header: di beranda, klik membersihkan `#bagian` dari alamat dan menggulir ke paling atas (`HomeLink`). Dari halaman lain tetap menuju beranda.
- Tombol "Buka aplikasi" di header dan menu mobile menuju `/layanan`. Warga tetap tanpa akun.
- Menu mobile: target sentuh 44px, fokus kembali ke tombol menu saat ditutup.
- `loading.tsx` dan `error.tsx` untuk area aplikasi (kerangka dengan tinggi stabil, tombol coba lagi).
- Bahasa lebih mudah dipahami di /indeks dan kartu kantor (tanpa "median", "kelompok", "pita", "editorial"). Biaya resmi diberi awalan "Dasar:".

## Penyeragaman font
- Font situs diganti dari Inter ke Plus Jakarta Sans (self-host lewat `@fontsource-variable/plus-jakarta-sans`), termasuk wordmark titik di footer. Folder `design/` tidak diubah karena hanya referensi.

## Langkah 5: Indeks Kejernihan
- Halaman `/indeks`: skor per kantor dan per kelompok, median biaya dan lama proses, serta cara menghitung.
- Migrasi kedua: tarif resmi disimpan pada tiap laporan, view statistik dibuat ulang dengan jumlah pelapor di atas tarif.
- Halaman kosong yang jujur sampai ada 5 laporan per kelompok, tanpa angka rekaan.
- Perbaikan lint pada form laporan (tautan memakai Link).

## Langkah 3 dan 4: Basis data dan form laporan
- Logo Servilens dan Tim Pemula Coding terpasang. Favicon, apple icon, dan gambar OG dibuat dari logo.
- Semua data dan label contoh dihapus dari UI. Hero memakai data layanan asli.
- Migrasi Supabase: layanan, kantor, laporan, view statistik dengan batas 5 laporan, RLS aktif, hak anon dicabut.
- Halaman `/lapor`: form tanpa akun, validasi di server, Turnstile, kunci anti-ganda. Tidak ada teks bebas.
- Tes untuk skema laporan, tanggal WIB, Turnstile, env, dan kesesuaian migrasi dengan kode.

## Langkah 2: Katalog layanan
- Kerangka aplikasi bergaya dashboard (sidebar, bilah atas, laci di mobile).
- Halaman `/layanan` dan `/layanan/[slug]` untuk SIM, Kartu Keluarga, dan SKCK.
- Data layanan bertipe, divalidasi skema saat dimuat, lengkap dengan sumber dan tanggal tinjau.
- Landing page ditautkan ke katalog. Halaman 404 bergaya situs.
- Tes unit untuk format, data, skema, ringkasan, dan pencocokan navigasi.

## Langkah 1: Landing page
- Hero, Masalah, Cara kerja, FAQ, footer, dan menu mobile.
