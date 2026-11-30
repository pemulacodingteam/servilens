# Changelog

## Perbaikan kontras warna (audit aksesibilitas PageSpeed)

- Laporan PageSpeed (Aksesibilitas 96) menandai lencana "Bukan situs resmi" di bilah atas: teks `app-primary` (#1f5eff) di atas latar `app-tint` (#e8eefb) hanya 4,40:1, di bawah batas WCAG AA 4,5:1. Pasangan yang sama dipakai di lencana catatan data contoh, ikon layanan, tab admin, dan chip sumber.
- Token baru `--color-app-primary-ink` (#1a4bd1, sekitar 6:1 di semua latar terang) dipakai untuk semua teks biru di area aplikasi dan admin (`text-app-primary` diganti `text-app-primary-ink`). `app-primary` tetap untuk latar tombol, garis, dan isian grafik, jadi tampilan tombol tidak berubah.
- Token teks lain digelapkan sedikit karena juga di bawah 4,5:1 pada sebagian latar tint (dihitung dengan rumus WCAG): `app-muted` #6b7280 ke #5b6270, `ink-faint` #71717a ke #62626b, `ink-muted` #84848e ke #5f5f68 (tidak terpakai, disesuaikan agar aman bila dipakai), `warn` #b54708 ke #a63f06, `app-success-text` #047857 ke #03684c. Semua minimal 4,9:1 terhadap setiap latar terang di token.
- Ikon centang kecil di "Cara kerja" memakai `text-blue-deep`, bukan `text-blue`, di atas `blue-tint`.
- Tidak ada perubahan skema, migrasi, dependensi, atau variabel lingkungan. Belum dijalankan oleh AI: format, typecheck, lint, tes, build, dan Lighthouse.

## Catatan data contoh untuk penjurian (FR-037)

- Halaman `/indeks` dan `/indeks/[kantor]` menampilkan catatan "Data contoh: angka di halaman ini memuat data contoh untuk peragaan lomba Techcomfest 2027, bukan laporan warga sebenarnya" di bawah judul. Alasannya: data dari `scripts/demo-data.sql` memuat nama kantor sungguhan dengan angka rekaan, jadi tanpa label bisa terbaca sebagai temuan nyata.
- Teks dan penanda ada di `src/config/demo-data.ts` (`DEMO_DATA_NOTICE`), komponennya `DemoDataNotice`. Penanda statis, bukan deteksi dari basis data, supaya tidak ada query atau migrasi baru dan supaya kegagalannya aman (label tetap tampil). Memakai `role="note"`, bukan `aside`, agar tidak ada masalah landmark di dalam `main`.
- Kebijakan diperbarui: data contoh boleh tetap ada selama penjurian asalkan berlabel, dan dihapus setelah lomba dengan `scripts/demo-data-cleanup.sql` lalu `enabled` diubah menjadi `false`. `PRD.md`, `README.md`, `OPERATIONS.md`, `QA-UAT.md`, dan komentar di `demo-data.sql` disesuaikan. Sebelumnya dokumen mewajibkan data uji dihapus sebelum tautan dikumpulkan.
- Tidak ada perubahan skema, migrasi, atau variabel lingkungan.
- Berkas bawaan `create-next-app` yang tidak dirujuk di mana pun dihapus: `public/next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`.
- Belum dijalankan oleh AI: format, typecheck, lint, tes, build, dan cek di browser.

## Turnstile dan alamat situs di wrangler.jsonc

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (site key publik widget Turnstile) dan `NEXT_PUBLIC_SITE_URL` (`https://servilens.pemulacodingteam.workers.dev`) ditambahkan ke blok `vars` di `wrangler.jsonc`. Kunci rahasia (`TURNSTILE_SECRET_KEY`) tetap hanya sebagai Secret di dashboard Cloudflare dan tidak pernah ditulis di repo.
- Setelah deploy, form `/lapor` hanya akan menerima kiriman bila `TURNSTILE_SECRET_KEY` sudah diisi sebagai Secret di Worker. `NEXT_PUBLIC_SITE_URL` juga perlu ditambahkan sebagai Variable (bukan Secret) di GitHub Actions agar halaman statis memakai alamat yang benar saat build.

## Perbaikan tautan kanal pengaduan

- Tautan Dumas Presisi Polri diganti menjadi `https://dumas.polri.go.id/dumas`. Domain lama `dumaspresisi.polri.go.id` (dengan atau tanpa `www.`) menghasilkan `DNS_PROBE_FINISHED_NXDOMAIN` di browser, padahal masih ditulis di artikel media dan situs Polres. Alamat baru ini dibuka dan dikonfirmasi langsung di browser pada 2026-11-30, bukan dari sumber tertulis, jadi sumber kanal di data masih menyebut domain lama dan hanya dipakai untuk keberadaan kanal, aplikasi Polisiku, dan syarat NIK. Ringkasan kanal menyebut aplikasi Polisiku (Polri Super App) dan bahwa melapor online perlu akun dengan NIK e-KTP.
- Tes baru memaksa semua alamat kanal berakhiran `.go.id` dan masuk daftar host resmi yang dicek manual. Pencarian web memunculkan banyak situs tiruan berlogo Polri (domain `.life` dan `.com` dengan nomor WhatsApp contoh), jadi domain tidak boleh diganti otomatis atau berdasarkan hasil pencarian saja.
- Alamat lain (`kemendagri.lapor.go.id`, `www.lapor.go.id`, `ombudsman.go.id`) dicocokkan lagi dengan sumber resmi atau dokumen instansi pemerintah dan tidak berubah.
- Skrip baru `npm run check:links` (`scripts/check-links.mjs`) memeriksa semua tautan luar di `complaint-channels.ts` dan `services.ts` dari komputer Anda. Statusnya PASS, WARN (diblokir pemeriksa otomatis atau lambat, buka manual), atau FAIL (alamat tidak ditemukan atau 404). Bila alamat gagal karena DNS, skrip mencoba versi dengan atau tanpa `www.` dan menyarankannya. Sengaja tidak termasuk `verify` karena bergantung pada jaringan.

## Halaman per kantor dan tombol Bagikan (FR-036)

- Rute baru `/indeks/[kantor]` (slug dari kolom `offices.slug` yang sudah ada, tanpa migrasi): judul kantor dan kota, indeks kantor itu (kartu yang sama dengan di `/indeks`), bagian "Menuju indeks" khusus kantor itu (tahap kasar, tanpa angka), tombol Laporkan, dan tautan kembali ke semua kantor. Kartu per kantor di `/indeks` kini punya tautan "Buka halaman kantor".
- Tombol **Bagikan** di `/indeks` dan di halaman kantor: memakai menu bagikan bawaan perangkat bila ada, kalau tidak atau gagal, menyalin tautan ke papan klip dan memberi tahu "Tautan disalin". Membatalkan menu bagikan tidak dianggap galat. Tautan yang dibagikan bersih dari query dan fragmen. Teks yang dibagikan tidak memuat angka skor supaya tidak basi.
- Keamanan dan privasi: aturan batas 5 laporan tidak berubah (kelompok di bawah batas hanya tampil sebagai tahap kasar). Slug diperiksa dengan aturan yang sama dengan basis data sebelum query, kantor nonaktif atau slug tak dikenal menghasilkan 404, dan kegagalan memuat progres tidak merusak halaman. Query statistik dan progres kini bisa disaring per kantor.
- `fetchOfficeNames` diganti `fetchOfficeDirectory` (id, slug, nama, kota) agar slug ikut terbaca dalam satu query.
- Tes baru: `office.test.ts` (aturan slug, peta kantor, progres per kantor tanpa angka, tombol kembali) dan `share.test.ts` (pembersihan tautan, skema yang ditolak). Belum dijalankan oleh AI.
- Tidak dikerjakan: gambar pratinjau (Open Graph) per kantor dan sitemap halaman kantor. Keduanya bergantung pada basis data di sisi Worker dan tidak sepadan dengan risikonya sekarang. Pratinjau memakai gambar bawaan situs.

## Jalur tindak lanjut resmi (FR-035)

- Halaman detail layanan punya panel "Kalau diminta lebih dari tarif resmi": tiga langkah umum (tanyakan dasar biaya dan minta bukti pembayaran resmi, catat dan simpan bukti, sampaikan lewat kanal resmi), kartu kanal pengaduan dengan tautan situs, telepon, dan WhatsApp, serta daftar sumber tiap kanal. Hasil "di atas tarif resmi" pada cek biaya kini punya tautan "Lihat ke mana bisa mengadu".
- Kanal per layanan: SIM dan SKCK ke Dumas Presisi Polri, layanan kependudukan ke Halo Dukcapil dan Lapor Kemendagri, semuanya juga ke SP4N-LAPOR! dan Ombudsman RI. Urutannya kanal instansi dulu, lembaga pengawas terakhir.
- Semua kanal ditinjau dari sumber publik pada 2026-11-28 (pencarian web, media nasional, dan situs Ombudsman). Tidak ada kanal yang dikarang. Kanal tanpa sumber ditolak oleh skema.
- Servilens ditegaskan bukan kanal pengaduan: teks panel menyebut laporan tidak diteruskan ke instansi mana pun, dan mengingatkan bahwa nomor bisa berubah serta agar tidak mengirim data pribadi ke nomor yang tidak jelas.
- Data di `src/content/complaint-channels.ts`, skema dan pembacanya di `src/lib/services/complaint.ts`. Tes baru `complaint.test.ts` menjaga: skema dan id unik, sumber https, nomor telepon dan WhatsApp cocok dengan nilai tampilan, setiap layanan punya kanal instansi yang tepat, urutan kanal. Belum dijalankan oleh AI.
- Panel disembunyikan saat dicetak (`print:hidden`).

## Daftar dokumen bisa dicentang dan dicetak (FR-034)

- Daftar "Dokumen persyaratan" di halaman layanan kini berupa kotak centang asli dengan hitungan "3 dari 7 dokumen siap" dan pesan saat semuanya siap. Tombol "Kosongkan centang" dan "Cetak daftar" tersedia.
- Centang tersimpan di perangkat per layanan (`localStorage`, kedaluwarsa 30 hari, hanya memuat label yang dicentang), tanpa akun dan tanpa permintaan jaringan. Bila penyimpanan diblokir, daftar tetap bisa dicentang dan dicetak. Render pertama sama dengan server agar hidrasi cocok, lalu isi dimuat dari perangkat.
- Cetak hanya memuat judul layanan, catatan sumber ("ditinjau pada ..."), dan daftar dokumen beserta centangnya. Navigasi (`data-print-hide`), biaya, ringkasan, dasar hukum, sumber, dan tombol aksi disembunyikan lewat CSS cetak.
- Tes baru `checklist.test.ts` (baca dan tulis catatan, kedaluwarsa, data rusak, label tidak lagi ada, label dokumen unik per layanan). Belum dijalankan oleh AI.

## Progres menuju indeks (FR-033)

- `/indeks` kini menunjukkan kombinasi kantor, layanan, dan keperluan yang sudah mulai terisi tetapi belum cukup untuk indeks, sebagai kartu bertahap "Baru mulai" atau "Hampir cukup" dengan tautan Laporkan ke layanan yang sama. Enam ditampilkan, sisanya disebut jumlahnya. Saat indeks masih kosong, bagian ini menggantikan halaman yang hanya berisi "belum ada data".
- **Tanpa angka.** Jumlah laporan dan sisa yang dibutuhkan tidak pernah sampai ke tampilan: tipe `GroupProgress` memang tidak memuatnya, tahap hanya dua, dan urutan memakai tahap lalu nama (bukan jumlah). Ini menjaga keputusan awal bahwa angka di bawah batas tidak dibuka, sambil tetap mengajak warga melapor.
- Migrasi baru `20261130120000_report_progress_view.sql`: view `office_service_report_counts` (security_invoker, hak anon dan authenticated dicabut, hanya service_role). Server memakai jumlahnya hanya untuk menentukan tahap. Batas minimum tidak ditulis di SQL, penyaringannya ada di server (`MIN_REPORTS_FOR_STATS`).
- Bila view belum ada atau gagal dibaca, bagian progres disembunyikan dan indeks tetap tampil normal (galat dicatat di log).
- Tes baru: `progress.test.ts` (tahap, urutan tanpa membocorkan jumlah, penyaringan, batas daftar) dan `progress-migration.test.ts` (urutan migrasi, hak akses, tanpa batas di SQL, kolom cocok dengan skema). Belum dijalankan oleh AI.

## Cek biaya instan (FR-032)

- Halaman detail layanan punya panel "Cek biaya yang diminta": pilih keperluan (bila lebih dari satu), ketik biaya yang diminta, dan hasilnya langsung tampil. Sesuai atau di bawah tarif resmi ditandai hijau. Di atas tarif resmi ditandai kuning dengan selisih rupiah, daftar biaya sah di luar tarif resmi milik layanan itu, dan tautan ke form laporan.
- Seluruh perhitungan terjadi di browser, tanpa permintaan jaringan dan tanpa penyimpanan, jadi berguna sebelum ada satu pun laporan. Logika murni di `src/lib/services/cost-check.ts` memakai `parseRupiah` yang sama dengan form laporan, sehingga format angka yang diterima sama.
- Teks hasil tidak menuduh: selisih ditulis sebagai selisih, bukan pelanggaran. Untuk layanan gratis (nol rupiah) teks menyebut sumber di halaman, bukan biaya lain.
- Tes baru `cost-check.test.ts` (format angka, batas, selisih, layanan gratis, dan keterkaitan dengan data layanan). Belum dijalankan oleh AI.

## Langkah 4: batas per jaringan per kelompok dan penanda admin

- Satu jaringan kini dibatasi 3 laporan per hari untuk tiap kelompok (kantor, layanan, keperluan), supaya satu pihak tidak memakai seluruh jatah kelompok itu (batas lonjakan 3 per jam dan 8 per hari berlaku untuk semua jaringan sekaligus). Memakai fungsi `consume_rate_limit` dan tabel yang sudah ada, jadi tidak ada migrasi baru. Kuncinya hash bergaram dari gabungan IP dan kelompok. Pesan penolakan menyarankan mencoba lagi besok.
- Navigasi admin menampilkan lencana jumlah laporan ditahan pada item Laporan (sidebar dan tab), agar laporan yang perlu diperiksa tidak terlewat. Bila jumlahnya gagal dimuat, panel tetap terbuka tanpa lencana. Belum dijalankan oleh AI.

## Langkah 3: label tingkat data dan FAQ laporan palsu

- Tiap angka kini diberi tingkat data berdasarkan jumlah laporan: data awal (5 sampai 9), data cukup (10 sampai 24), data kuat (25 ke atas). Logika di `src/lib/stats/confidence.ts` (batas dapat diubah di satu tempat), tampil di kartu skor gabungan, kartu kantor, dan tiap kelompok (`ConfidenceBadge`), netral warnanya agar tidak tertukar dengan pita skor. Butir "Tingkat data" ditambahkan di "Cara menghitung".
- FAQ baru "Bagaimana kalau ada yang mengisi laporan palsu?" yang menjelaskan pendekatan pola, bukan laporan tunggal. Belum dijalankan oleh AI.

## Langkah 2: karantina lonjakan

- Laporan ke kelompok (kantor, layanan, keperluan) yang sama ditahan bila dalam 1 jam terakhir sudah ada 3 laporan, atau dalam 24 jam terakhir sudah ada 8 (laporan yang ditolak admin tidak dihitung). Alasan penahanan: Lonjakan laporan. Batas ada di `BURST_HOUR_MAX` dan `BURST_DAY_MAX` (`src/lib/reports/constants.ts`) dan dikirim ke fungsi basis data sebagai argumen.
- Migrasi `20261129130000_burst_quarantine.sql` mengganti fungsi `submit_report` dengan versi yang mengunci hitungan per kelompok (advisory lock) supaya dua pengiriman bersamaan tidak sama-sama lolos. Jalankan setelah migrasi `20261129120000`. Dokumen keamanan mencatat risiko sisa yang diterima. Belum dijalankan oleh AI.

## Langkah 1: cek kewajaran angka dan status ditahan

- Laporan dengan biaya jauh di atas tarif resmi (lebih dari 4 kali tarif dan lebih dari tarif ditambah Rp300.000) atau proses lebih dari 30 hari tidak ditolak, tetapi ditahan (status baru `pending`) dan tidak dihitung di indeks sampai admin menyetujuinya. Batasnya ada di `src/lib/reports/constants.ts` dan tidak ditampilkan ke pengguna.
- Migrasi `20261129120000_report_quarantine.sql`: status `pending`, kolom `flag_reasons`, indeks laporan ditahan, dan fungsi `submit_report` (menentukan status dan menyimpan secara atomik). Hanya menambah, tidak menghapus data; langkah pemulihan ada di komentar berkas. **Jalankan migrasi ini sebelum mendeploy kode**, karena pengiriman laporan kini memanggil `submit_report`.
- Panel admin: saringan dan kartu Ditahan, alasan penahanan per laporan, tombol Setujui dan Tolak untuk laporan ditahan. Riwayat memakai aksi audit yang sudah ada (`report.restore` untuk menyetujui). Pesan sukses ke warga menjelaskan bahwa laporan tidak biasa diperiksa dulu tanpa menyebut batasnya. Belum dijalankan oleh AI.

## Logo: 9 kotak tepat di tengah lensa

- Pada semua berkas logo, kelompok 9 kotak tergeser sekitar 1 persen ke kanan dan 2 persen ke bawah dari titik tengah lensa (pada ikon 512px: 5,5px ke kanan dan 9,5px ke bawah). Kelompok kotak digeser kembali ke titik tengah lensa dengan presisi sub-piksel, dan cincin, gagang, serta latar tidak disentuh. Berlaku untuk `servilens-mark.webp` (header dan sidebar), `servilens-logo.webp` (halaman 404), `icon.png`, `apple-icon.png`, `favicon.ico` (dibuat ulang dari ikon yang sudah dikoreksi), dan `opengraph-image.png` (gambar saat tautan dibagikan). Sisa selisih terukur kurang dari 0,3px. Perlu dilihat langsung di browser, dan gambar bagikan di sosial media dapat tersimpan di cache platform.

## Variabel dashboard tidak lagi hilang saat deploy

- `wrangler.jsonc` kini memakai `keep_vars: true` supaya variabel yang hanya diisi lewat dashboard Cloudflare tidak dihapus oleh deploy. Variabel yang ada di blok `vars` tetap ditimpa oleh isi file.
- `RATE_LIMIT_SALT` sengaja tidak ditulis di repo. Nilainya harus bertipe Secret di dashboard (Secret tidak pernah ditimpa deploy). `OPERATIONS.md` menegaskan tipenya. Belum dijalankan oleh AI.

## Kartu rincian grafik blok tidak lagi mengubah tinggi

- Kartu rincian di samping grafik blok `/indeks` kini punya tinggi tetap: nama kantor maksimal tiga baris dan nama layanan dua baris (dipotong dengan titik tiga, teks lengkap tetap ada di `title` dan untuk pembaca layar). Sebelumnya nama panjang membuat kartu dan grafik memanjang ke bawah setiap kali kursor berpindah kolom. Belum dijalankan oleh AI.

## Bahasa lebih mudah dipahami warga

- "Jenis biaya" diganti "Keperluan" di form, pesan galat, Indeks, Privasi, dan FAQ (contoh: layanan Perpanjangan SIM, keperluan SIM A). Nama kolom data (`fee_variant`) tidak berubah.
- "Median" jadi "Umumnya" (disertai penjelasan nilai tengah), "pita" jadi "kategori", "Kantor terukur" jadi "Kantor dinilai", "Primer dan Sekunder" jadi "Sumber utama dan Sumber pendukung", "Estimasi" jadi "Perkiraan", "Unduh CSV" jadi "Unduh data". Header kolom berkas unduhan ikut diganti.
- "Anti-spam" jadi pemeriksaan "bukan robot", dan istilah teknis (validasi di server, hash, garam rahasia, kunci acak) diganti kalimat biasa di FAQ dan Privasi. Belum dijalankan oleh AI.

## Draf form laporan dan dashboard HP seperti aplikasi

- Draf form `/lapor`: layanan, kantor, jenis biaya, tanggal, biaya, lama proses, dan satuan disimpan otomatis di `localStorage` perangkat, jadi tidak hilang saat refresh, pindah tab, atau pindah menu. Logika murni ada di `src/lib/reports/draft.ts` (validasi ulang isi penyimpanan, kedaluwarsa tujuh hari, pembersihan nilai yang layanan atau kantornya sudah tidak ada) dan akses penyimpanan di `draft-storage.ts`. Draf dihapus setelah laporan terkirim atau lewat tombol Kosongkan isian. Layanan dari alamat `?layanan=` menang atas draf. Kunci pengiriman ikut tersimpan supaya kirim ulang setelah jawaban server hilang tidak membuat laporan ganda.
- Draf dibaca setelah hidrasi (form dibangun ulang sekali lewat `key`) agar HTML server dan render pertama sama. Form tidak menyimpan sebelum hidrasi supaya form kosong tidak menimpa draf. Halaman Privasi mendapat bagian "Draf di perangkatmu".
- Standar Niconsite diterapkan ke area aplikasi: jarak hanya dari skala 4, 8, 12, 16, 24, 32, tepi halaman 16px di HP dan 24px di layar lebar, jarak antarbagian 24px. Tipografi mengikuti skala 12, 14, 16, 18, 24 (`text-xs`, `text-sm`, `text-base`, `text-lg`, `text-2xl`), tanpa ukuran, `leading-[...]`, dan `tracking-[...]` acak. Radius area aplikasi memakai dua token baru: `rounded-field` (8px) dan `rounded-panel` (12px). Warna border aplikasi dipertegas supaya garis tidak terlalu tipis di HP.
- Gaya bersama di `src/components/app/styles.ts` (kartu, tombol utama dan sekunder, tautan teks, kolom isian) dengan keadaan lengkap: default, hover, fokus, ditekan, nonaktif. Menggantikan kelas tombol yang diulang di banyak berkas.
- HP lebih lega dan ringkas: tiga kartu angka `/indeks` sebaris tanpa catatan, mini grafik, dan tautan; tautan ajakan lapor di dalam kartu dihapus karena sudah ada tab Lapor; heatmap tanpa sumbu angka; kartu per kantor memindahkan label pita ke bawah nama dan empat angkanya tanpa kotak; kartu layanan jadi baris dengan panah; "Cara menghitung" dilipat di HP dan terbuka di layar lebar (`ResponsiveDisclosure`); bilah atas memakai judul ringkas; tombol penuh lebar di form.
- Teks dipangkas di judul halaman Indeks, Layanan, dan Lapor, dan label kecil di atas judul disembunyikan di HP. Ditinjau secara statis, belum dijalankan oleh AI. Bukti verifikasi FR-018, FR-019, FR-020, dan FR-024 kedaluwarsa.

## Ikon layanan 2D flat yang seragam

- Ilustrasi 3D untuk Perpanjangan SIM, Kartu Keluarga, dan SKCK diganti ikon 2D flat bergaya sama. Tiga layanan yang tadinya memakai huruf awal (KTP Elektronik, Akta Kelahiran, Surat Keterangan Pindah) kini punya ikon juga, didaftarkan di `src/config/art.ts`.
- Latar hijau `#00FF00` dibuang jadi transparan, dipotong rapat, lalu dibuat 512 x 512 WebP (10 sampai 23 KB per berkas, di bawah anggaran 60 KB). `ASSET_VERSION` dinaikkan ke `20261127` supaya cache setahun tidak menahan ikon lama.
- `art.test.ts`: daftar `SERVICES_AWAITING_ART` dihapus. Setiap layanan wajib punya ikon yang ada berkasnya dan tidak lebih dari 60 KB. Belum dijalankan oleh AI.

## Perbaikan PageSpeed: CSS inline, font preload, cache aset setahun

- CSS disisipkan ke HTML (`experimental.inlineCss`), menghapus permintaan CSS yang memblokir render (estimasi hemat 300 ms) dan memperpendek rantai HTML, CSS, font.
- Font dipindah dari impor CSS `@fontsource` ke `next/font/local` (`src/config/fonts.ts`): subset latin, preload otomatis, fallback Arial dengan metrik disesuaikan. Token `--font-sans` kini memakai `var(--font-jakarta)`, dan wordmark titik di footer ikut.
- Cache `/brand/*` dan `/images/*` dinaikkan dari satu hari ke satu tahun `immutable`. Semua rujukan aset kini lewat `assetUrl()` (`src/config/assets.ts`, `?v=ASSET_VERSION`). Tes cache diganti: memeriksa header baru dan menolak rujukan aset tanpa versi.
- `servilens-mark.webp` diperkecil dari 192 px (16 KB) ke 96 px (sekitar 5 KB), sesuai ukuran tampil.
- Animasi hero memakai keyframes `rise-soft` (hanya transform) sehingga konten hero tidak mulai dari opacity 0. Tes gerak ditambah.
- Perubahan environment variable atau skema data: tidak ada. Belum dibuild dan belum dijalankan oleh AI, jalankan `npm run verify` sebelum deploy.

## Standar visual: hover kartu dihapus, token warna

- Kartu ringkasan, kartu kantor, dan baris tabel admin tidak lagi berubah border, bayangan, atau latar saat kursor menyentuhnya. Token `shadow-card-hover` dihapus. Animasi grafik dan dashboard (bilah tumbuh, cincin dan donat menggambar, batang naik, blok memudar, angka naik, reveal saat gulir) tidak diubah.
- Hover tersisa hanya pada elemen yang bisa diklik (tombol, tautan, item navigasi, kartu layanan, kolom grafik blok) dan hanya mengubah warna. Efek tekan berskala pada `ButtonLink` serta panah yang bergeser pada kartu layanan dan kartu hero dihapus.
- Hex acak di komponen diganti token bernama di `globals.css` (netral aplikasi, netral landing, warna data grafik, peringatan). Radius `rounded-lg` pada navigasi dan kotak isi diseragamkan ke `rounded-md`.
- Tes hover kartu diperbarui menjadi pemeriksaan bahwa kartu tidak punya efek hover. Ditinjau secara statis, belum dijalankan oleh AI.

## Navigasi HP: bilah di bawah layar

- Di HP (di bawah 769px) laci samping diganti bilah navigasi tetap di bawah layar, tiga tab: Layanan, Lapor, Indeks (komponen `AppBottomNav`, label pendek dari `shortLabel` di `app-nav.ts`, nama lengkap tetap jadi nama aksesibel). Tinggi 56px, mendukung area aman bawah, item aktif memakai `aria-current`.
- Bilah atas di HP kini hanya berisi tombol kembali (halaman detail) atau logo ke beranda situs, judul bagian, dan lencana "Bukan situs resmi". Tombol buka menu, overlay, penguncian gulir, dan tangkapan Escape dihapus karena tidak ada laci lagi; `AppShell` tidak lagi komponen klien.
- Konten diberi ruang bawah dan `scroll-padding-bottom` supaya tidak tertutup bilah. Layar lebar tidak berubah. Ditinjau secara statis, belum dijalankan oleh AI.

## Latar hero putih dan kanvas biru gradien

- Latar hero kini putih polos. Pola titik dan garis sirkuit di belakang hero (`hero-background.webp`) dihapus.
- Kanvas biru (hero dan tiga langkah "Cara kerja") kini hanya gradien CSS bertumpuk saja. Pola titik `::before` dan gambar `pattern-section-blue.webp` dihapus, begitu juga komponen `CanvasBackdrop` dan kunci `ART.heroBackground` serta `ART.patternBlue`. Latar gelap section "Masalah" dan stiker tidak diubah. Ditinjau secara statis, belum dijalankan oleh AI.

## Hero lebih bersih: ilustrasi utama dihapus

- Ilustrasi laptop dan kaca pembesar di hero dihapus karena landing terasa terlalu ramai. Hero kini: label SDG, judul, satu paragraf, dua tombol, lalu kartu biaya resmi di kanvas biru. Berkas `hero-main-visual.webp`, kunci `ART.heroMain`, dan kelas `.fade-edges` (hanya dipakai ilustrasi itu) ikut dihapus. Latar pola hero, stiker, dan pola section tidak diubah. Belum dijalankan oleh AI.

## Kerapian visual: baris yang menabrak di HP dan token desain

- Perbaikan utama: kartu "Biaya resmi menurut peraturan" di hero. Nama layanan
  (misalnya "Perpanjangan SIM") dan rentang harga dipaksa satu baris, sehingga di
  kartu sempit teks saling menimpa. Kini kartu memakai container query: di kartu
  sempit nama dan harga ditumpuk, di kartu lebar sejajar. Tombol panah tidak lagi
  ikut menyempitkan nama.
- Pola yang sama dicari di seluruh komponen dan diperbaiki: daftar biaya di
  halaman layanan (harga pindah ke bawah bila sempit), judul kartu `MockCard`
  (judul dan lencana boleh turun baris), judul kelompok dan angka di kartu per
  kantor, nilai statistik yang sebelumnya dipotong `truncate` (kini membungkus),
  daftar sumber, instansi di kartu layanan, dan ikon centang yang bisa gepeng.
- Heatmap skor per kantor tidak lagi memaksa lebar 500 px (geser samping di HP).
  Di HP nama dan skor satu baris, sel di bawahnya. Dari lebar `sm` tetap tiga
  kolom seperti sebelumnya.
- Kolom isian (form laporan, login admin, pencarian layanan) memakai 16px di HP
  agar iOS tidak memperbesar halaman saat fokus.
- Target sentuh di HP dinaikkan ke 44px untuk pilihan urutan dan tombol CSV di
  grafik blok dan tautan footer.
- Token baru di `globals.css`: warna teks sekunder, umpan balik, radius
  (`control` 4px, `card` 10px), bayangan `float`, dan dua ukuran teks. Nilai
  hex dan piksel acak diganti dengan token. Radius 3px dan 4px disatukan jadi 4px.
  Semua teks di bawah 12px dinaikkan ke 12px.
- Jaring pengaman `overflow-wrap: break-word` untuk judul, paragraf, daftar, dan
  label.
- `.prettierrc.json` baru dengan `endOfLine: auto` supaya berkas berakhiran baris CRLF (checkout Windows) tidak dianggap gagal oleh `format:check`. Aturan gaya lain tetap bawaan Prettier.
- `docs/DESIGN.md` baru memuat token dan aturan tata letak. Tidak ada dependensi,
  skema, atau env baru. Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Navigasi aplikasi: tidak lagi melempar ke beranda

- Sidebar warga kini hanya Layanan, Laporan pengalaman, dan Indeks Kejernihan. Tautan Beranda, Cara kerja, dan Pertanyaan umum dihapus karena ketiganya membawa warga keluar dari aplikasi ke landing page di tengah penggunaan. `APP_FOOTER_LINKS` dan ikon `info` di `app-nav.ts` ikut dihapus.
- Panah kembali di bilah atas hanya muncul di halaman detail (misalnya `/layanan/skck`) dan menuju daftar induknya. Di halaman bagian utama panah itu sebelumnya menuju beranda situs. `getBackTarget` kini mengembalikan `null` bila tidak ada induk di menu aplikasi.
- Logo di sidebar tetap menuju beranda situs sebagai satu-satunya jalan keluar yang disengaja.
- Tes `nav-match.test.ts` diperbarui. Tidak ada dependensi, skema, atau env baru. Belum dijalankan oleh AI.

## Layanan kependudukan dan cakupan Malang Raya

- Tiga layanan baru di `src/content/services.ts`: KTP Elektronik, Akta Kelahiran, dan Surat Keterangan Pindah. Ketiganya Rp0 menurut UU 24/2013 Pasal 79A, sehingga setiap rupiah yang diminta langsung terbaca sebagai selisih. Syarat dokumen mengutip Perpres 96/2018 (Pasal 15, 21, 25, 33, 34) yang dibaca langsung dari teks JDIH Setkab, dengan sumber standar pelayanan daerah untuk waktu penyelesaian. Angka waktu resmi tetap `null` karena tidak ada satu angka nasional.
- Denda keterlambatan pelaporan akta dicatat sebagai biaya lain (Perpres 96/2018 Pasal 73 dan 76), bukan tarif penerbitan, supaya tidak membuat laporan yang sah terbaca sebagai selisih.
- Migrasi baru `20261128120000_malang_raya_and_civil_registry.sql`: tiga layanan, enam kantor (Disdukcapil, Satlantas, dan Polres untuk Kabupaten Malang dan Kota Batu), dan 15 tautan kantor-layanan. Hanya data rujukan, tanpa perubahan struktur, aman dijalankan ulang (`on conflict do nothing`). Disdukcapil Kota Malang kini juga melayani ketiga layanan baru.
- Teks yang berulang (instansi, dasar hukum, sumber Ombudsman, catatan dokumen) dijadikan konstanta bersama di `services.ts`. Isi layanan KK tidak berubah.
- `migration.test.ts` kini membaca semua blok `insert`, bukan hanya yang pertama, dan menambah pemeriksaan: tautan hanya ke kantor dan layanan yang terdaftar, tiap layanan punya kantor, slug kantor tidak ganda. `services.test.ts` dan `list.test.ts` diperbarui untuk enam layanan.
- Ilustrasi tiga layanan baru belum ada. Kartu memakai huruf awal (perilaku yang sudah dirancang di `ServiceCard`). `art.test.ts` mencatatnya lewat daftar `SERVICES_AWAITING_ART` agar layanan berikutnya tetap wajib punya ilustrasi.
- Data demo `scripts/demo-data.sql` sengaja tidak diperluas ke kantor baru, agar tidak ada data rekaan atas nama instansi nyata tambahan.
- Tidak ada dependensi atau env baru. Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Aset visual: hero, pola latar, stiker, ilustrasi layanan

- Aset dibuat lewat prompt Gemini, lalu diproses: latar hijau stiker dan ilustrasi layanan dibuang jadi transparan (dengan despill agar tidak ada tepi hijau), semua disimpan sebagai WebP di `public/images/` (terbesar 41 KB). Daftar berkas dan sumbernya ada di `public/images/README.md`.
- Hero: latar pola titik dan garis sirkuit (`hero-background.webp`, hanya md ke atas karena di HP titiknya menabrak judul), ilustrasi utama laptop dan kaca pembesar (`hero-main-visual.webp`, tepinya dipudarkan lewat `.fade-edges` agar menyatu dengan latar), warna latar hero memakai token baru `--color-ice`. Kartu biaya resmi tetap sebagai bukti di bawahnya.
- Kanvas biru (hero dan tiga langkah "Cara kerja") memakai pola `pattern-section-blue.webp` lewat komponen `CanvasBackdrop`. Tiap langkah punya stiker di sudut kanvas (dokumen, koin, tetesan), hanya md ke atas supaya tidak menutupi kartu contoh.
- Section "Masalah" memakai latar gelap berpola (`pattern-section-dark.webp`). FAQ mendapat stiker kaca pembesar, footer mendapat stiker timbangan di samping tombol ajakan.
- Kartu layanan dan header detail layanan memakai ilustrasi per layanan (`getServiceArt` di `src/config/art.ts`, dikunci dengan slug). Layanan tanpa ilustrasi tetap memakai huruf awal. `PageIntro` menerima prop opsional `art`.
- Semua gambar dipasang lewat `ProtectedImage` atau `LazyProtectedImage` (di bawah fold), sesuai FR-015. Tes baru `src/config/art.test.ts` memastikan semua berkas yang dirujuk ada dan setiap layanan punya ilustrasi.
- `sticker-03-grid-symbol.webp` sudah disiapkan tetapi belum dipasang di halaman mana pun.
- `src/components/stats/band-donut-card.tsx` dihapus. Berkas ini sisa kode mati yang sudah dicatat terhapus di entri sebelumnya, tetapi masih mengimpor `countByBand` yang sudah tidak ada sehingga membuat type check gagal.
- Tidak ada dependensi, skema, atau env baru. Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Per kantor dan Cara menghitung lebih rapi

- Kartu per kantor disusun ulang: kepala memuat cincin skor, nama, jumlah laporan, dan lencana pita dalam satu baris (tidak ada lagi ruang kosong di tengah). Tiap kelompok layanan memuat judul dan skor, bilah, lalu empat angka dalam kotak kecil: sesuai tarif, tarif resmi, median dibayar (oranye bila di atas tarif), median proses. Kalimat panjang dihapus.
- Grid kartu memakai `auto-fit` (minimal 360 px) sehingga tiga kantor tampil satu baris dan tidak ada kartu yatim di kolom kedua.
- Panel "Cara menghitung" disusun ulang dari daftar kalimat menjadi: kotak rumus, legenda tiga pita warna dengan rentang skor, tiga catatan singkat berjudul, dan satu catatan penutup. Isi aturan tidak berubah.
- Tidak ada dependensi, skema, atau env baru. Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Rapikan landing dan dashboard mengikuti General Website Quality Standard

Landing:

- Hero hanya menyatakan penawaran sekali. Dua kartu (daftar layanan dan biaya resmi) yang memuat tarif sama digabung jadi satu kartu "Biaya resmi menurut peraturan" yang juga menjadi jalan masuk ke tiap layanan (HERO-10, STRUCT-14). Satu aksi utama "Laporkan pengalamanmu", satu aksi sekunder "Lihat Indeks Kejernihan" (CTA-11, CTA-13). Tombol "Buka aplikasi" tetap hanya di header.
- Teks hero dan FAQ diperbaiki agar sesuai rumus sebenarnya (persen pelapor yang membayar sesuai tarif resmi atau lebih murah, lama proses belum dinilai).
- "Masalah" hanya memuat masalah, tanpa jawaban yang diulang di "Cara kerja". Judul tidak lagi mengulang tiga butir di bawahnya.
- "Cara kerja": daftar poin yang mengulang isi paragraf dan kartu contoh dihapus. Foto latar yang filenya belum ada (menghasilkan 404) dihapus beserta `public/images/README.md`. Teks kartu contoh dibesarkan.
- FAQ: pertanyaan "Apa itu Servilens?" dihapus karena mengulang hero.
- Footer: blok pitch yang mengulang hero diganti ajakan penutup dengan label dan tujuan yang sama dengan aksi utama hero. Kolom "Catatan" dihapus karena mengulang pengumuman atas dan FAQ. Varian tombol `white` ditambahkan.
  Dashboard `/indeks`:
- Kartu KPI dari empat jadi tiga. "Skor gabungan" dihapus karena sudah jadi sorotan di kartu Kejernihan layanan. Grid tiga kolom mulai lebar desk.
- Kartu "Sebaran kantor" (donat) dihapus karena mengulang lencana tiap kantor. Heatmap tampil selebar halaman di bagian "Perbandingan kantor".
- Kode yang tidak lagi dipakai dihapus: `BandDonutCard`, `MiniShareBars`, `MiniSparkline`, `sparkPaths`, `countByBand` beserta tesnya.
- Teks pengantar dan "Cara menghitung" diringkas, isi dan angka tetap sama.
- Tidak ada dependensi, skema, atau env baru. Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Grafik blok lebih rapat dan fitur eksplorasi

- Grafik blok "Laporan per layanan": kolom kini melebar mengisi ruang (lebar minimal 56 px, maksimal 120 px) dan kartu rincian menjadi kolom grid sendiri di sebelah kanan, bukan lagi melayang absolut. Ruang kosong antara grafik dan kartu hilang, di layar sempit kartu tetap turun ke bawah grafik.
- Kartu rincian kini memuat tarif resmi, median dibayar (oranye bila di atas tarif), median durasi, dan lencana pita (Jernih, Agak keruh, Keruh). Semua dari data yang sudah dimuat halaman.
- Urutkan kolom: bawaan, skor terendah, laporan terbanyak. Skala tinggi blok tidak berubah saat diurutkan.
- Navigasi keyboard: tombol panah kiri dan kanan, Home, End memindah fokus antar kolom.
- Unduh CSV dari grafik (data agregat saja, tanpa data pelapor). Sel diawali `=`, `+`, `-`, `@` dinetralkan agar tidak terbaca sebagai rumus. Logika murni di `lib/stats/columns.ts` dengan tes.
- Tinggi area blok grafik tidak lagi dikunci 10 x 8 px: sumbu dan blok meregang setinggi kartu rincian di sampingnya (tinggi minimal tetap sama), sehingga tidak ada ruang kosong di bawah grafik pada lebar wide. Label kolom diberi tinggi tetap 16 px supaya sumbu sejajar dengan blok.
- Tidak ada dependensi, skema, atau env baru. Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Dashboard indeks mengikuti desain

- `/indeks` disusun ulang: bagian Ringkasan (empat kartu KPI dengan mini grafik: batang skor per kantor, donat sesuai vs di atas tarif, tiga kolom porsi laporan, garis skor antar kelompok), Kejernihan layanan (kartu gabungan: gauge setengah lingkaran skor gabungan di kiri, grafik blok laporan per kelompok di kanan), Rincian skor (heatmap skor per kantor dan donat sebaran kantor), lalu Per kantor dan Cara menghitung seperti sebelumnya.
- Grafik blok (`ReportBlocks`, client component) interaktif: kolom adalah tombol (hover, fokus, klik) dan kartu rincian menampilkan angka pasti. Bawaan memilih kelompok dengan skor terendah. Satu blok satu laporan, atau mewakili beberapa laporan bila kolom lebih dari 10 blok.
- Tidak ada angka "vs minggu lalu" karena riwayat belum disimpan. Tidak ada query atau skema baru, semua dari data yang sudah dimuat halaman. Skor gabungan memakai bobot jumlah laporan (`summarizeOffices`).
- Logika grafik dipisah ke `lib/stats/chart.ts` (busur donat, skala blok, kurva garis) dengan tes. `Panel` kini memberi `id` pada section supaya bisa jadi tujuan tautan `#cara-menghitung`. Panel sebaran bilah di `/indeks` diganti donat, `SegmentedBar` tetap dipakai di `/admin`.
- Tidak ada dependensi, skema, atau env baru. Belum dijalankan oleh AI. Verifikasi menunggu pemilik proyek.

## Grafik dan gerak dashboard

- `/indeks`: skor kantor kini cincin SVG (`ScoreRing`) yang tergambar dari kosong sampai nilainya, angka di tengah naik bersamaan. Panel baru "Sebaran kantor menurut kategori" memakai bilah bersegmen (`SegmentedBar`) yang tumbuh dari kiri. Sebaran dihitung `countByBand`, selalu tiga pita berurutan.
- `/admin`: panel "Komposisi laporan" (disetujui dan ditolak) memakai `SegmentedBar` yang sama. Baris tabel masuk memudar berurutan (maksimal 12 langkah) dan memberi latar tipis saat hover.
- Kartu ringkasan dan kartu kantor: border dan bayangan berubah halus saat hover, tanpa transform karena `rise-in` memakai fill both.
- Warna semantik dipusatkan di `components/app/tone.ts` dan `components/stats/band-style.ts` (sebelumnya peta warna ada di dalam kartu kantor).
- Cincin dan bilah menunggu kartunya muncul (reveal). Mati total pada mode kurangi gerak. Cincin dekoratif, skor tetap dibaca lewat teks. Pengecualian performa `stroke-dashoffset` dicatat di `PERFORMANCE.md`.
- Skrip data uji untuk melihat grafik: `scripts/demo-data.sql` (menambah laporan palsu bertanda kunci khusus) dan `scripts/demo-data-cleanup.sql` (menghapus hanya data itu). Jalankan manual di SQL Editor, hapus sebelum tautan dikumpulkan.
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

- Font situs diganti dari Inter ke Plus Jakarta Sans (self-host lewat `@fontsource-variable/plus-jakarta-sans`), termasuk wordmark titik di footer.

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
