# Kinerja

Skor Lighthouse bukan satu-satunya ukuran. Ukur sebelum dan sesudah tiap perubahan, dan bandingkan data lapangan dengan data laboratorium.

## Target Core Web Vitals (persentil ke-75, data lapangan)

| Metrik | Target                |
| ------ | --------------------- |
| LCP    | 2,5 detik atau kurang |
| INP    | 200 ms atau kurang    |
| CLS    | 0,1 atau kurang       |

## Anggaran aset

| Sumber                                                  | Anggaran                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| Foto "Cara kerja"                                       | WebP, maksimal 120 KB per file                                |
| Aset hias (pola latar, stiker, ilustrasi layanan, hero) | WebP, maksimal 60 KB per file. Stiker 512 px, bertransparansi |
| Logo dan ikon                                           | WebP atau SVG, maksimal 70 KB per file                        |
| Font                                                    | satu keluarga variabel (Plus Jakarta Sans)                    |
| Skrip pihak ketiga                                      | hanya Turnstile, hanya di `/lapor`                            |
| Halaman beranda                                         | tanpa pustaka tambahan di luar dependensi saat ini            |
| Animasi Lottie ("Cara kerja")                           | JSON maksimal 60 KB per file, dimuat lazy, tanpa `lottie-web` |

## Teknik yang diterapkan

- **Gambar.** Memakai `aspect-ratio` sehingga ruangnya dipesan, dan gambar di bawah layar dimuat lazy (`LazyProtectedImage`). Format WebP.
- **Gerak.** Animasi masuk (`rise`, `rise-soft`, `Reveal`) hanya `transform`, tanpa opacity awal 0, sehingga judul dan teks terlihat sejak lukisan pertama. `prefers-reduced-motion: reduce` mematikan transisi dan animasi.
- **Pengecualian gerak.** Buka tutup FAQ memakai `grid-template-rows` karena tinggi auto tidak bisa ditransisikan (satu panel, 300 ms). Cincin skor (`ScoreRing`) menganimasikan `stroke-dashoffset` pada satu lingkaran SVG kecil per kartu kantor, dan irisan donat (`DonutChart`) menganimasikan `stroke-dasharray`. Keduanya hanya repaint, tanpa efek ke tata letak. Batang mini (`bar-rise`) hanya `transform`, dan fade baris tabel admin (`row-in`) serta blok grafik (`block-in`) hanya `opacity`.
- **Animasi Lottie.** Tiga animasi "Cara kerja" (`public/lottie`) diputar oleh pemutar SVG kecil buatan sendiri (`src/components/ui/lottie`), yang hanya dipahami format yang dipakai skrip pembuatnya. Pemutar dan JSON diunduh lewat `import()` dan `fetch` saat panggung mendekati layar (200 px), bukan di muatan awal. Animasi dijeda saat di luar layar atau tab tersembunyi, dan menjadi satu bingkai diam bila `prefers-reduced-motion`. Ruangnya dipesan dengan `aspect-ratio`, dan kartu statis tetap di HTML sebagai cadangan, jadi LCP dan CLS tidak terpengaruh. Lompatan bingkai setelah tab kembali dibatasi enam bingkai. Animasi pemindai biaya di hero (`pemindai-biaya.json`) memakai pemutar yang sama, tetapi karena berada di layar pertama, unduhannya menunggu `load` selesai dan peramban senggang (`requestIdleCallback`), tidak memengaruhi LCP, dan hanya varian yang cocok dengan tata letak baris yang diunduh (satunya disembunyikan CSS) sehingga di HP tidak diunduh sama sekali.
- **Grafik.** Dibuat dari SVG dan CSS tanpa pustaka. Grafik blok dibatasi 10 baris per kolom, sehingga jumlah elemen tidak ikut membengkak saat laporan bertambah.
- **Turnstile.** Dimuat `afterInteractive`, hanya di `/lapor`, dengan `preconnect` ke originnya dan ruang `min-h-[65px]` agar tidak menggeser tata letak.
- **Cache aset.** `public/_headers` memberi cache satu tahun `immutable` untuk `/brand/*`, `/images/*`, `/lottie/*`, dan `/_next/static/*` (berkas hasil build sudah ber-hash di namanya). Aman karena semua rujukan aset lewat `assetUrl()` (`src/config/assets.ts`) yang menambah `?v=ASSET_VERSION`. Mengganti isi berkas cukup dengan menaikkan `ASSET_VERSION`. Sebuah tes menolak rujukan yang tidak lewat `assetUrl()`.
- **CSS inline.** CSS disisipkan ke HTML (`experimental.inlineCss` di `next.config.ts`) supaya tidak ada CSS yang memblokir render dan rantai HTML, CSS, font lebih pendek. Harganya HTML tiap halaman sekitar 11 KB (terkompresi) lebih besar, tetapi navigasi di dalam situs tidak mengunduh ulang HTML penuh.
- **Font.** Lewat `next/font/local` (`src/config/fonts.ts`): subset latin saja, di-preload, dengan fallback Arial yang metriknya disesuaikan (`size-adjust`) sehingga tidak ada pergeseran saat font tiba.
- **Logo.** `servilens-mark.webp` 96 x 96 piksel, sekitar 5 KB.
- **Kontras warna.** Semua token teks dihitung dengan rumus WCAG terhadap setiap token latar terang, minimal 4,5 banding 1. Teks biru memakai `app-primary-ink`, bukan `app-primary`. Token teks baru perlu dicek dengan cara yang sama sebelum dipakai di atas `app-tint`, `app-input`, atau `blue-tint`.
- **Kompresi dan protokol.** Brotli atau Gzip dan HTTP/2 atau HTTP/3 ditangani Cloudflare. Minifikasi dan code splitting oleh build Next.js.

## Batasan yang diketahui

- Audit PageSpeed "Legacy JavaScript" (sekitar 14 KiB) berasal dari polyfill bawaan runtime Next.js, bukan kode aplikasi, dan tidak masuk skor. Menambalnya berarti mengganti modul internal framework.
- Audit "Reduce unused JavaScript" sebagian besar adalah React dan runtime Next.js. Tidak ada pustaka tambahan di beranda yang bisa dibuang.
- Bila build membuat `_headers` sendiri, aturan `/brand/*` dan `/images/*` di `public/_headers` harus tetap ada.

## Cara mengukur

1. Buka [pagespeed.web.dev](https://pagespeed.web.dev) atau tab Lighthouse di Chrome DevTools, lalu uji tiap halaman publik (`/`, `/layanan`, `/lapor`, `/indeks`, `/privasi`) untuk HP dan desktop.
2. Biarkan jendela browser tetap di latar depan selama pengukuran. Status `NO_FCP` berarti browser pengukur tidak sempat melukis halaman, bukan skor rendah. Ulangi pengukurannya.
3. Bandingkan hasilnya dengan target di atas. Data lapangan (CrUX) baru tersedia setelah ada cukup pengunjung.
4. Ukur ulang setelah tiap deploy yang mengubah tampilan, gambar, font, atau skrip.
