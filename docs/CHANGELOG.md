# Changelog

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
