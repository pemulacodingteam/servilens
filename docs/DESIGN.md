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
| Radius landing      | `rounded-control` (4px), `rounded-card` (10px), `rounded-full` (lencana dan bilah)                                                                 | Dipakai landing page dan panel admin                              |
| Radius aplikasi     | `rounded-field` (8px, tombol, kolom isian, kotak isi), `rounded-panel` (12px, kartu dan panel), `rounded-full` (lencana dan bilah)                 | Dipakai `(app)`. Radius baru harus punya alasan dan didaftarkan   |
| Bayangan            | `shadow-card`, `shadow-tooltip`, `shadow-drawer`, `shadow-float`                                                                                   | `shadow-float` untuk kartu yang melayang di atas kanvas biru      |
| Ukuran teks         | 12px (`text-xs`) sampai 14px, `text-body-sm` (13px), `text-body-md` (15px), lalu judul                                                             | Tidak ada teks di bawah 12px                                      |
| Warna data grafik   | `tone-success`, `tone-warning`, `tone-danger`, `app-primary`                                                                                       | Hijau, kuning, merah, biru. Selalu disertai angka atau label teks |
| Netral antarmuka    | `app-nav`, `app-heading`, `app-subtle-hover`, `app-border-active`, `app-track`                                                                     | Pengganti hex acak di komponen aplikasi                           |
| Netral landing      | `ink-black`, `ink-deep`, `ink-body`, `paper`, `line-mid`, `line-card`, `blue-tint`                                                                 | Pengganti hex acak di komponen landing page                       |
| Border              | 1px, 1.5px (ikon plus FAQ), 2px (fokus)                                                                                                            | Tidak ada garis di luar nilai ini. `app-border` sengaja tidak pucat |
| Spasi aplikasi      | 4, 8, 12, 16, 24, 32, 48 px (`1`, `2`, `3`, `4`, `6`, `8`, `12`)                                                                                   | Tanpa kelipatan setengah (`2.5`, `3.5`) dan tanpa nilai `[..px]`  |
| Tipografi aplikasi  | 12, 14, 16, 18, 24 px (`text-xs`, `sm`, `base`, `lg`, `2xl`)                                                                                       | Tanpa `text-[..px]`, `leading-[..]`, `tracking-[..]`              |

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

## Pola area aplikasi (HP dulu)

- Tepi halaman 16px di HP dan 24px di layar lebar. Jarak antarbagian 24px,
  antarkartu 12px (HP) atau 16px (layar lebar), isi kartu 16px (HP) atau 24px.
- Gaya kartu, tombol, tautan teks, dan kolom isian hanya dari
  `src/components/app/styles.ts`. Komponen baru memakainya, bukan menyalin kelas.
- HP: informasi yang diulang di bagian lain disembunyikan, bukan diperkecil.
  Kartu angka hanya label dan angka, tautan ajakan lapor tidak diulang karena
  ada tab Lapor, instansi di kartu layanan ada di halaman detail.
- Penjelasan panjang yang bukan inti dilipat di HP lewat
  `ResponsiveDisclosure` (`<details>` bawaan, terbuka di layar lebar).
- Form: satu kolom, tombol utama penuh lebar, isian disimpan otomatis sebagai
  draf (lihat `src/lib/reports/draft.ts`). Elemen yang muncul saat mengetik
  tidak boleh menggeser kolom di atas atau di bawah kursor.
- Keadaan lengkap untuk tombol dan tautan: default, hover, fokus terlihat,
  ditekan (`active:`), dan nonaktif (`aria-disabled`). Tab bawah menambah
  keadaan aktif lewat `aria-current`.

## Anti-AI-slop

Tidak ada testimoni, rating, logo klien, atau statistik rekaan. Ikon, bayangan,
gradien, dan animasi dipasang bila membantu memahami, bukan sebagai hiasan.
Data pada kartu selalu dari sumber yang sama dengan halaman layanan.

## Daftar periksa sebelum rilis

Lihat bagian "Kerapian visual" di `QA-UAT.md`. Pemeriksaannya dijalankan
pemilik proyek di browser, bukan oleh AI.
