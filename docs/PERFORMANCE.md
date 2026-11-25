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
- `public/_headers`: cache satu hari dengan stale-while-revalidate untuk `/brand/*` dan `/images/*` (tanpa `immutable` karena nama berkas tanpa hash).
- Kompresi (Brotli atau Gzip) dan HTTP/2 atau HTTP/3 ditangani Cloudflare. Minifikasi dan code splitting oleh build Next.js.

## Belum dikerjakan atau belum diukur

- Font: `@fontsource-variable` mengunduh subset sesuai unicode-range. Preload dan `size-adjust` untuk fallback belum dipasang karena butuh pengukuran dan nama berkas ber-hash.
- Efek `public/_headers` di OpenNext Cloudflare belum dicek di deploy nyata. Bila build membuat `_headers` sendiri, pastikan aturan `/brand/*` dan `/images/*` tetap ada.
- Belum ada Lighthouse CI, RUM, atau Search Console. Pantau setelah tiap deploy besar, mingguan selama lomba, lalu bulanan.

## Hasil pengukuran

Belum ada. Isi tanggal, perangkat, jaringan, dan nilai LCP, INP, CLS di sini setelah mengukur.
