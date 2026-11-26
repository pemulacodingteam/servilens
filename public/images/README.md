# Aset visual

Semua berkas WebP, dipasang lewat `ProtectedImage` atau `LazyProtectedImage` (friksi UI, bukan jaminan). Jangan taruh gambar privat di folder `public/`. Nama berkas dan pemetaan layanan ada di `src/config/art.ts`.

Dibuat dengan prompt Gemini. Stiker dan ikon layanan awalnya berlatar hijau `#00FF00`, lalu dibuang jadi transparan. Ikon layanan berupa 2D flat bergaya sama (biru Servilens, putih, hitam) tanpa 3D dan tanpa bayangan. Bila mengganti gambar, pakai nama berkas yang sama dan tetap WebP, maksimal 60 KB, lalu naikkan `ASSET_VERSION` di `src/config/assets.ts` supaya pengunjung tidak memakai versi lama dari cache.

| Berkas                          | Ukuran                | Dipakai di                                |
| ------------------------------- | --------------------- | ----------------------------------------- |
| `pattern-section-dark.webp`     | 1376 x 768            | Latar section "Masalah"                   |
| `service-perpanjangan-sim.webp` | 512 x 512, transparan | Kartu dan header layanan                  |
| `service-kartu-keluarga.webp`   | 512 x 512, transparan | Kartu dan header layanan                  |
| `service-skck.webp`             | 512 x 512, transparan | Kartu dan header layanan                  |
| `service-ktp-el.webp`           | 512 x 512, transparan | Kartu dan header layanan                  |
| `service-akta-kelahiran.webp`   | 512 x 512, transparan | Kartu dan header layanan                  |
| `service-surat-pindah.webp`     | 512 x 512, transparan | Kartu dan header layanan                  |
| `sticker-01-lens.webp`          | 512 x 512, transparan | FAQ                                       |
| `sticker-02-droplet.webp`       | 512 x 512, transparan | "Cara kerja" langkah 3                    |
| `sticker-03-grid-symbol.webp`   | 512 x 512, transparan | Belum dipasang                            |
| `sticker-04-document.webp`      | 512 x 512, transparan | "Cara kerja" langkah 1                    |
| `sticker-05-coin.webp`          | 512 x 512, transparan | "Cara kerja" langkah 2                    |
| `sticker-06-scale.webp`         | 512 x 512, transparan | Footer                                    |

Layanan baru: buat ikon `service-<slug>.webp` dengan gaya yang sama, daftarkan di `src/config/art.ts`, dan pastikan di bawah 60 KB. Tes `art.test.ts` mewajibkan setiap layanan punya ikon.

Catatan:

- Latar hero putih polos dan kanvas biru memakai gradien CSS (`.blue-canvas` di `globals.css`), jadi tidak ada gambar latar untuk keduanya.
- Ilustrasi tidak memuat teks, logo, atau lambang instansi apa pun.
