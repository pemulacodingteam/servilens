# Performa

Target ini adalah sasaran untuk diukur, bukan janji. Skor Lighthouse bukan satu-satunya ukuran. Ukur sebelum dan sesudah tiap perubahan, dan catat hasil nyata di bawah.

## Target Core Web Vitals (persentil ke-75, data lapangan)

| Metrik | Target                |
| ------ | --------------------- |
| LCP    | 2,5 detik atau kurang |
| INP    | 200 ms atau kurang    |
| CLS    | 0,1 atau kurang       |

## Anggaran (usulan awal, sesuaikan setelah pengukuran pertama)

| Sumber                                                  | Anggaran                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| Foto "Cara kerja"                                       | WebP, maksimal 120 KB per file                                |
| Aset hias (pola latar, stiker, ilustrasi layanan, hero) | WebP, maksimal 60 KB per file. Stiker 512 px, bertransparansi |
| Logo dan ikon                                           | WebP atau SVG, maksimal 70 KB per file                        |
| Font                                                    | satu keluarga variabel (Plus Jakarta Sans)                    |
| Skrip pihak ketiga                                      | hanya Turnstile, hanya di `/lapor`                            |
| Halaman beranda                                         | tanpa pustaka tambahan di luar dependensi saat ini            |

## Yang sudah diterapkan di kode

- Gambar dengan `aspect-ratio` sehingga ruangnya dipesan, foto dan logo di bawah fold dimuat lazy (`LazyProtectedImage`).
- Animasi masuk (`hero-rise`, `Reveal`) hanya `transform` dan `opacity`. Satu pengecualian: buka tutup FAQ memakai `grid-template-rows` karena tinggi auto tidak bisa ditransisikan, cakupannya kecil (satu panel, 300 ms). Hero memakai opacity awal 0 sampai 550 ms, ukur dampaknya ke LCP.
- Pengecualian kedua: cincin skor (`ScoreRing`) menganimasikan `stroke-dashoffset` pada satu lingkaran SVG kecil per kartu kantor. Hanya repaint, tanpa efek ke tata letak. Irisan donat (`DonutChart`) menganimasikan `stroke-dasharray` dengan alasan dan cakupan yang sama (maksimal tiga lingkaran per donat, dua donat di `/indeks`). Batang mini (`bar-rise`) hanya `transform`. Fade baris tabel admin (`row-in`) dan blok grafik (`block-in`) hanya `opacity`. Grafik blok dibatasi 10 baris per kolom (satu blok mewakili beberapa laporan bila perlu), jadi jumlah elemen tidak ikut membengkak saat laporan bertambah.
- Animasi lain hanya `transform`, `opacity`, dan warna. `prefers-reduced-motion: reduce` mematikan transisi dan animasi.
- Turnstile dimuat `afterInteractive`, hanya di `/lapor`, dengan `preconnect` ke originnya dan ruang `min-h-[65px]` agar tidak menggeser tata letak.
- `public/_headers`: cache satu tahun `immutable` untuk `/brand/*` dan `/images/*`. Aman karena semua rujukan aset lewat `assetUrl()` (`src/config/assets.ts`) yang menambah `?v=ASSET_VERSION`. Mengganti isi berkas cukup dengan menaikkan `ASSET_VERSION`. Sebuah tes menolak rujukan `/brand/` atau `/images/` yang tidak lewat `assetUrl()`.
- CSS disisipkan ke HTML (`experimental.inlineCss` di `next.config.ts`) supaya tidak ada CSS yang memblokir render dan rantai HTML, CSS, font lebih pendek. Harganya HTML tiap halaman sekitar 11 KB (terkompresi) lebih besar, tetapi navigasi di dalam situs tidak mengunduh ulang HTML penuh.
- Font lewat `next/font/local` (`src/config/fonts.ts`): subset latin saja, di-preload, dengan fallback Arial yang metriknya disesuaikan (`size-adjust`) sehingga tidak ada pergeseran saat font tiba.
- Hero memakai `rise-soft` (hanya `transform`, tanpa opacity awal 0), jadi teks hero terlihat sejak cat pertama. Keyframes `rise` (dengan opacity) tetap dipakai halaman aplikasi.
- Logo `servilens-mark.webp` 96 x 96 (dua sampai tiga kali ukuran tampil 28 sampai 32 px), sekitar 5 KB.
- Kompresi (Brotli atau Gzip) dan HTTP/2 atau HTTP/3 ditangani Cloudflare. Minifikasi dan code splitting oleh build Next.js.

- Kontras warna: semua token teks dicek dengan rumus WCAG terhadap setiap token latar terang, minimal 4,5:1 (teks biru memakai `app-primary-ink`, bukan `app-primary`). Token teks baru wajib dicek dengan cara yang sama sebelum dipakai di atas `app-tint`, `app-input`, atau `blue-tint`.

## Belum dikerjakan atau belum diukur

- Efek `public/_headers` di OpenNext Cloudflare belum dicek di deploy nyata. Bila build membuat `_headers` sendiri, pastikan aturan `/brand/*` dan `/images/*` tetap ada.
- Audit PageSpeed "Legacy JavaScript" (sekitar 14 KiB) berasal dari polyfill bawaan runtime Next.js, bukan kode aplikasi, dan tidak masuk skor. Tidak ditambal karena butuh mengganti modul internal framework. Cek lagi setelah naik versi Next.js.
- Audit "Reduce unused JavaScript" sebagian besar adalah React dan runtime Next.js. Tidak ada pustaka tambahan di beranda yang bisa dibuang.
- `experimental.inlineCss` dan `next/font/local` belum dibuild oleh AI di sesi ini. Jalankan `npm run verify`, lalu ukur ulang Lighthouse.
- Belum ada Lighthouse CI, RUM, atau Search Console. Pantau setelah tiap deploy besar, mingguan selama lomba, lalu bulanan.

## Hasil pengukuran

Belum ada. Isi tanggal, perangkat, jaringan, dan nilai LCP, INP, CLS di sini setelah mengukur.
