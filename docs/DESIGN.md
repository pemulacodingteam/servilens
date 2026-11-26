# Desain visual

Aturan kerapian Servilens mengikuti prinsip "Niconsite Visual Precision and
Consistency Standard", disesuaikan dengan identitas Servilens (Plus Jakarta
Sans, biru `#2563eb`, tanpa Inter). Nilai contoh pada standar itu (warna teal,
font Inter dan Sora, skala 12 kolom) tidak dipakai mentah. Yang dipakai adalah
prinsipnya: token, konsistensi, dan setiap elemen punya alasan.

## Token

Semua token ada di `@theme` pada `src/app/globals.css`. Komponen memakai nama
token, bukan nilai acak.

| Kelompok            | Token                                                                                                                                              | Catatan                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Warna teks sekunder | `ink-subtle`, `ink-faint`, `on-dark`, `on-dark-strong`                                                                                             | Kontras sudah dicek terhadap latar pemakaiannya                   |
| Umpan balik         | `danger`, `danger-bg`, `danger-border`, `warn`                                                                                                     | Galat dan peringatan, selalu disertai teks                        |
| Radius              | `rounded-control` (4px, landing), `rounded-md` (6px, kontrol dan kotak isi di aplikasi), `rounded-card` (10px), `rounded-full` (lencana dan bilah) | Radius baru harus punya alasan dan didaftarkan di sini            |
| Bayangan            | `shadow-card`, `shadow-tooltip`, `shadow-drawer`, `shadow-float`                                                                                   | `shadow-float` untuk kartu yang melayang di atas kanvas biru      |
| Ukuran teks         | 12px (`text-xs`) sampai 14px, `text-body-sm` (13px), `text-body-md` (15px), lalu judul                                                             | Tidak ada teks di bawah 12px                                      |
| Warna data grafik   | `tone-success`, `tone-warning`, `tone-danger`, `app-primary`                                                                                       | Hijau, kuning, merah, biru. Selalu disertai angka atau label teks |
| Netral antarmuka    | `app-nav`, `app-heading`, `app-subtle-hover`, `app-border-active`, `app-track`                                                                     | Pengganti hex acak di komponen aplikasi                           |
| Netral landing      | `ink-black`, `ink-deep`, `ink-body`, `paper`, `line-mid`, `line-card`, `blue-tint`                                                                 | Pengganti hex acak di komponen landing page                       |
| Border              | 1px, 1.5px (ikon plus FAQ), 2px (fokus)                                                                                                            | Tidak ada garis di luar nilai ini                                 |

## Aturan tata letak yang dikunci

- Nama dan angka dalam satu baris tidak boleh saling menimpa. Bila lebar tidak
  cukup, angka pindah ke bawah nama. Kartu biaya hero memakai container query
  (`@container` dan `@sm:`) karena yang menentukan adalah lebar kartu, bukan
  lebar layar.
- Elemen flex yang berisi teks bebas memakai `min-w-0`. Jaring pengaman
  `overflow-wrap: break-word` ada di `globals.css` untuk judul, paragraf, daftar,
  dan label.
- Gulir horizontal hanya lokal (tabel admin, grafik blok), tidak pernah di
  tingkat halaman, dan tidak dipakai untuk menutupi tata letak yang rusak.
- Kolom isian memakai 16px di HP supaya iOS tidak memperbesar halaman saat
  fokus, dan 13px di layar `app` ke atas.
- Target sentuh utama minimal 44px di HP (`min-h-11`), boleh lebih kecil di
  desktop.
- Gerak hanya dengan alasan dan selalu menghormati `prefers-reduced-motion`.
- Kartu tidak punya efek hover (tanpa perubahan border, bayangan, atau posisi).
  Hover hanya untuk elemen yang bisa diklik (tombol, tautan, item navigasi,
  kartu layanan, kolom grafik blok) dan hanya mengubah warna latar, warna teks,
  atau garis bawah. Tidak ada efek tekan berskala, panah yang bergeser, atau
  bayangan yang membesar. Animasi grafik dashboard (bilah, cincin, donat, blok,
  angka naik) dan reveal saat gulir tetap dipakai.

## Anti-AI-slop

Tidak ada testimoni, rating, logo klien, atau statistik rekaan. Ikon, bayangan,
gradien, dan animasi dipasang bila membantu memahami, bukan sebagai hiasan.
Data pada kartu selalu dari sumber yang sama dengan halaman layanan.

## Daftar periksa sebelum rilis

Lihat bagian "Kerapian visual" di `QA-UAT.md`. Pemeriksaannya dijalankan
pemilik proyek di browser, bukan oleh AI.
