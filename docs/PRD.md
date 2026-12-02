# PRD Servilens

Status: Final untuk babak penyisihan Techcomfest 2027.

## Ringkasan

Servilens adalah indeks transparansi layanan publik. Aplikasi menampilkan
ketentuan resmi (biaya, dokumen, waktu) lalu membandingkannya dengan pengalaman
warga yang baru mengurus, dan menyajikan selisihnya sebagai Indeks Kejernihan.
Dibuat untuk Web Application Competition Techcomfest 2027, Sub-Tema 1 (SDG 16).

## Batasan lomba yang mengikat

- Batas pengumpulan karya: 18 Desember 2026, 23.59 WIB. Final 27 Januari 2027.
- Wajib: tautan web yang di-hosting publik, repo GitHub (monorepo), video demo.
- Dilarang: template, unsur promosi, SARA, pornografi.
- Tim harus bisa menjelaskan dan menunjukkan kode sumber, termasuk bagian yang dibantu AI.

## Prinsip data

- Tidak ada data rekaan. Ketentuan resmi diringkas dari sumber publik dan selalu
  memuat sumber, jenis (primer atau sekunder), dan tanggal tinjau.
- Angka laporan hanya berasal dari warga yang mengisi form. Sebelum ada cukup
  laporan, halaman publik menyatakan belum ada data dan tidak menampilkan skor.
- Pengecualian untuk penjurian lomba: data contoh dari `scripts/demo-data.sql`
  boleh dipasang agar indeks terlihat berfungsi, dengan syarat selalu diberi
  label "Data contoh" di `/indeks` dan halaman kantor (`DEMO_DATA_NOTICE`),
  disebut di video demo dan README, lalu dihapus setelah lomba selesai.
- Tanpa teks bebas, tanpa data pribadi pelapor, tanpa nama petugas.
- Indeks per kantor, layanan, dan keperluan baru tampil bila ada minimal 5
  laporan yang disetujui. Sebelum itu hanya tahap kasar (baru mulai atau hampir
  cukup) yang tampil, tanpa jumlah, biaya, durasi, atau tanggal.

## Kebutuhan

| ID     | Kebutuhan                                                                                                                                                                                                        | Prioritas |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| FR-001 | Landing page yang menjelaskan masalah dan cara kerja                                                                                                                                                             | Tinggi    |
| FR-002 | Katalog layanan: biaya resmi, dokumen, sumber aturan dan tanggalnya                                                                                                                                              | Tinggi    |
| FR-003 | Basis data kantor, layanan, dan laporan dengan akses hanya lewat server                                                                                                                                          | Tinggi    |
| FR-004 | Form laporan pengalaman tanpa akun, divalidasi di server, anti-spam                                                                                                                                              | Tinggi    |
| FR-005 | Indeks Kejernihan dan halaman statistik publik (`/indeks`)                                                                                                                                                       | Tinggi    |
| FR-006 | Panel admin: moderasi laporan, aktif atau nonaktif kantor, riwayat audit. Konten layanan tetap diubah lewat repositori (`src/content/services.ts`) agar tiap perubahan melewati tinjauan dan tanggal sumber      | Sedang    |
| FR-008 | Pembatas laju pengiriman laporan per jaringan                                                                                                                                                                    | Tinggi    |
| FR-009 | Pengerasan basis data (hak bawaan, pemicu tanggal, fungsi terbatas)                                                                                                                                              | Tinggi    |
| FR-007 | Deploy lewat CI, video demo, dokumentasi serah terima                                                                                                                                                            | Tinggi    |
| FR-010 | (Dibatalkan) Verifikasi dua langkah untuk admin, dihapus atas keputusan pemilik                                                                                                                                  | -         |
| FR-011 | Pembatas laju masuk admin dan log keamanan                                                                                                                                                                       | Tinggi    |
| FR-012 | CSP, HSTS, dan cookie sesi admin berumur pendek                                                                                                                                                                  | Tinggi    |
| FR-013 | Pengelolaan rantai pasok: versi dipatok, pemindai rahasia, audit, Dependabot                                                                                                                                     | Sedang    |
| FR-014 | Halaman kebijakan privasi                                                                                                                                                                                        | Sedang    |
| FR-015 | Proteksi akses gambar (friksi UI, bukan jaminan)                                                                                                                                                                 | Sedang    |
| FR-016 | Performa yang baik dan terukur dengan Core Web Vitals                                                                                                                                                            | Sedang    |
| FR-025 | Draf form laporan: isian dan pilihan tersimpan di perangkat, tidak hilang saat refresh, pindah tab, atau pindah menu                                                                                             | Tinggi    |
| FR-026 | Dashboard dan halaman aplikasi di HP terasa seperti aplikasi: lega, konsisten, ringkas, mengikuti aturan di `DESIGN.md`                                                                                          | Tinggi    |
| FR-027 | Cek kewajaran angka di server: laporan dengan biaya jauh di atas tarif atau proses sangat lama ditahan (status ditahan), tidak dihitung di indeks sampai admin menyetujui                                        | Tinggi    |
| FR-028 | Karantina lonjakan: laporan ke kelompok yang sama ditahan bila lebih dari 3 dalam 1 jam atau lebih dari 8 dalam 24 jam                                                                                           | Tinggi    |
| FR-029 | Label tingkat data (awal 5 sampai 9, cukup 10 sampai 24, kuat 25 ke atas) di indeks, kartu kantor, dan kelompok, disertai jawaban FAQ tentang laporan palsu                                                      | Tinggi    |
| FR-030 | Batas 3 laporan per jaringan per kelompok (kantor, layanan, keperluan) per hari, agar satu pihak tidak memakai seluruh jatah kelompok                                                                            | Sedang    |
| FR-031 | Penanda jumlah laporan ditahan di navigasi admin agar tidak terlewat                                                                                                                                             | Sedang    |
| FR-032 | Cek biaya instan di halaman layanan: warga mengetik biaya yang diminta dan langsung melihat sesuai atau di atas tarif resmi. Dihitung di perangkat, tanpa data laporan dan tanpa akun                            | Tinggi    |
| FR-033 | Progres menuju indeks: kombinasi yang sudah mulai terisi tetapi belum cukup tampil sebagai tahap kasar (baru mulai atau hampir cukup) dengan tautan lapor. Jumlah pasti tidak ditampilkan                        | Tinggi    |
| FR-034 | Daftar dokumen di halaman layanan bisa dicentang (tersimpan di perangkat, tanpa akun) dan dicetak sebagai daftar bersih                                                                                          | Sedang    |
| FR-035 | Jalur tindak lanjut resmi di halaman layanan: langkah umum dan kanal pengaduan resmi yang bersumber (Dumas Presisi Polri, Halo Dukcapil, SP4N-LAPOR!, Ombudsman). Servilens tidak meneruskan laporan ke instansi | Tinggi    |
| FR-036 | Halaman per kantor (`/indeks/[slug]`) yang bisa dibagikan, dengan indeks kantor itu, tahap menuju indeks, dan tombol Bagikan (menu bagikan perangkat atau salin tautan). Aturan batas 5 laporan tetap berlaku    | Sedang    |
| FR-037 | Catatan "Data contoh" di `/indeks` dan halaman kantor selama data contoh terpasang untuk penjurian lomba, bisa dimatikan lewat satu penanda di `src/config/demo-data.ts`                                         | Tinggi    |

## Rumus Indeks Kejernihan

Skor kelompok = persen pelapor yang membayar tidak lebih dari tarif resmi.
Skor kantor = gabungan semua kelompoknya, berbobot jumlah laporan. Pita:
Jernih 90 ke atas, Agak keruh 70 sampai 89, Keruh di bawah 70. Lama proses
ditampilkan sebagai nilai tengah (median) karena standar waktu ditetapkan
tiap kantor. Tarif resmi disimpan pada tiap laporan saat dikirim.

## Cakupan yang dibangun

1. Landing page (FR-001).
2. Katalog layanan dan kerangka aplikasi (FR-002).
3. Basis data Supabase: skema, migrasi, RLS, kantor rujukan (FR-003).
4. Form laporan dan anti-spam (FR-004).
5. Perhitungan Indeks Kejernihan dan halaman statistik (FR-005).
6. Panel admin, pembatas laju, pengerasan basis data (FR-006, FR-008, FR-009).
7. CI deploy, kinerja, dan aksesibilitas (FR-007).
8. Kepercayaan data, fitur warga, dan halaman per kantor (FR-025 sampai FR-037).

## Keputusan

- **Cakupan:** Malang Raya (Kota Malang, Kabupaten Malang, Kota Batu), 9 kantor dan 6 layanan di migrasi.
- **Nama:** Servilens.
- **Basis data:** Supabase paket gratis, dipantau agar tetap aktif sampai final 27 Januari 2027. Cadangan lewat `supabase db dump` (lihat `OPERATIONS.md`).

## Kebutuhan nonfungsional

Aksesibilitas WCAG 2.2 AA sebagai target, tata letak responsif tanpa overflow
horizontal, pemuatan cepat di HP, validasi dan otorisasi di server.
