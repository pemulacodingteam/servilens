# Aset visual

Semua berkas WebP, dipasang lewat `ProtectedImage` atau `LazyProtectedImage` (friksi UI, bukan jaminan). Jangan taruh gambar privat di folder `public/`. Nama berkas dan pemetaan layanan ada di `src/config/art.ts`.

Dibuat dengan prompt Gemini. Stiker dan ilustrasi layanan awalnya berlatar hijau `#00FF00`, lalu dibuang jadi transparan. Bila mengganti gambar, pakai nama berkas yang sama dan tetap WebP, maksimal 60 KB.

| Berkas                          | Ukuran                | Dipakai di                                               |
| ------------------------------- | --------------------- | -------------------------------------------------------- |
| `hero-background.webp`          | 1376 x 694            | Latar hero (md ke atas)                                  |
| `hero-main-visual.webp`         | 1200 x 896            | Ilustrasi utama hero, tampil 640 px dengan `.fade-edges` |
| `pattern-section-blue.webp`     | 1376 x 768            | Latar kanvas biru (hero dan "Cara kerja")                |
| `pattern-section-dark.webp`     | 1376 x 768            | Latar section "Masalah"                                  |
| `service-perpanjangan-sim.webp` | 512 x 512, transparan | Kartu dan header layanan                                 |
| `service-kartu-keluarga.webp`   | 512 x 512, transparan | Kartu dan header layanan                                 |
| `service-skck.webp`             | 512 x 512, transparan | Kartu dan header layanan                                 |
| `sticker-01-lens.webp`          | 512 x 512, transparan | FAQ                                                      |
| `sticker-02-droplet.webp`       | 512 x 512, transparan | "Cara kerja" langkah 3                                   |
| `sticker-03-grid-symbol.webp`   | 512 x 512, transparan | Belum dipasang                                           |
| `sticker-04-document.webp`      | 512 x 512, transparan | "Cara kerja" langkah 1                                   |
| `sticker-05-coin.webp`          | 512 x 512, transparan | "Cara kerja" langkah 2                                   |
| `sticker-06-scale.webp`         | 512 x 512, transparan | Footer                                                   |

Belum ada ilustrasi untuk `ktp-el`, `akta-kelahiran`, dan `surat-pindah`. Kartunya memakai huruf awal. Bila dibuat, pakai nama `service-ktp-el.webp`, `service-akta-kelahiran.webp`, `service-surat-pindah.webp`, daftarkan di `src/config/art.ts`, dan kosongkan `SERVICES_AWAITING_ART` di `art.test.ts`.

Catatan:

- `hero-background.webp` sudah dipotong (pita biru di bawah dibuang) dan glow di tengahnya diratakan agar tidak bentrok dengan `hero-main-visual.webp`. Warna dasarnya `#f3f9fe`, sama dengan token `--color-ice`.
- Ilustrasi tidak memuat teks, logo, atau lambang instansi apa pun.
