# Checklist fitur

Implementasi dan verifikasi dicatat terpisah. IMPLEMENTED tidak berarti teruji.
Verifikasi baru PASS setelah pemilik proyek menjalankan pemeriksaan dan melapor.

| ID | Fitur | Implementasi | Verifikasi | Catatan |
| --- | --- | --- | --- | --- |
| FR-001 | Landing page | IMPLEMENTED | NOT RUN | Tanpa data contoh. Kartu hero memakai data layanan asli |
| FR-002 | Katalog layanan | IMPLEMENTED | NOT RUN | Data belum dicek ke dokumen asli |
| FR-003 | Basis data | IMPLEMENTED | NOT RUN | Migrasi belum dijalankan ke proyek Supabase |
| FR-004 | Form laporan | IMPLEMENTED | NOT RUN | Butuh env Supabase dan Turnstile. Belum diuji di browser |
| FR-005 | Indeks dan statistik | IMPLEMENTED | NOT RUN | `/indeks`. Rumus perlu disepakati. Kosong sampai ada 5 laporan per kelompok |
| FR-006 | Panel admin | IMPLEMENTED | NOT RUN | `/admin`: moderasi laporan, aktif atau nonaktif kantor, riwayat audit. Perlu migrasi ketiga, akun Auth, dan baris di `admin_users` |
| FR-008 | Pembatas laju laporan | IMPLEMENTED | NOT RUN | 10 laporan per jam per hash IP. Perlu migrasi ketiga dan `RATE_LIMIT_SALT` |
| FR-009 | Pengerasan basis data | IMPLEMENTED | NOT RUN | Hak bawaan objek baru dicabut, pemicu tanggal, fungsi hanya untuk service_role |
| FR-007 | CI deploy dan demo | PARTIAL | NOT RUN | Workflow, `wrangler.jsonc`, header keamanan, dan panduan siap. Deploy pertama, Turnstile, secrets, video demo belum |
| FR-010 | MFA TOTP untuk admin | DROPPED | N/A | Dihapus atas keputusan pemilik. Admin masuk dengan email dan kata sandi, dijaga batas laju (FR-011) |
| FR-011 | Pembatas laju masuk admin dan log keamanan | IMPLEMENTED | NOT RUN | 20 per jaringan dan 10 per akun per 15 menit. Perlu migrasi kelima dan `RATE_LIMIT_SALT` |
| FR-012 | CSP, HSTS 1 tahun, cookie sesi 1 jam | IMPLEMENTED | NOT RUN | CSP belum diuji di browser. Masih memakai `'unsafe-inline'`, lihat `SECURITY.md` |
| FR-013 | Rantai pasok: versi dipatok, scan rahasia, audit CI, Dependabot | IMPLEMENTED | NOT RUN | Pastikan `npm ci` lolos setelah versi dipatok |
| FR-014 | Halaman privasi | IMPLEMENTED | NOT RUN | Belum memuat kanal kontak. Tambahkan setelah tim menentukan kanal resminya |
| FR-015 | Proteksi akses gambar | IMPLEMENTED | NOT RUN | `ProtectedImage` dan `LazyProtectedImage`. Hanya friksi UI. Cek klik kanan dan drag di browser |
| FR-016 | Standar performa | IMPLEMENTED | NOT RUN | Lazy gambar, reduced motion, cache aset statis, preconnect Turnstile. Ukur Lighthouse dan CrUX sendiri, lihat `PERFORMANCE.md` |
| FR-017 | Animasi landing page dan FAQ accordion | IMPLEMENTED | NOT RUN | Cek di browser, termasuk mode kurangi gerak dan keyboard |
| FR-018 | Dashboard `/indeks` mengikuti `design/servilens_dashboard.html` | IMPLEMENTED | NOT RUN | Empat kartu KPI dengan mini grafik, kartu gabungan (gauge skor dan grafik blok interaktif), heatmap skor per kantor, donat sebaran, lalu kartu per kantor dengan cincin skor. Bilah komposisi di `/admin`. Tanpa angka pembanding minggu lalu karena belum ada riwayat. Cek di browser dan mode kurangi gerak |
| FR-019 | Grafik blok `/indeks`: tata letak sejajar kartu, urutkan, panah keyboard, unduh CSV, rincian tarif dan durasi | IMPLEMENTED | NOT RUN | Cek di browser lebar 1121 px ke atas dan bawahnya, unduhan CSV di bawah CSP, fokus keyboard |
| FR-020 | Rapikan landing dan dashboard (alur satu section satu tugas, tanpa pesan berulang, satu aksi utama) | IMPLEMENTED | NOT RUN | Cek hero di HP, kartu biaya resmi, tombol footer, KPI tiga kolom, heatmap lebar penuh. Ukur Lighthouse mobile |
| BR-001 | Logo, favicon, gambar OG | IMPLEMENTED | NOT RUN | Cek tampilan di tab browser dan pratinjau tautan |

## Menunggu manusia
- Cek tarif, syarat, dan dasar hukum di `src/content/services.ts` ke dokumen aslinya.
- Cek nama kantor di migrasi, lengkapi standar waktu pelayanan tiap kantor.
- Jalankan kelima migrasi, isi env (termasuk `RATE_LIMIT_SALT` dan kunci publik Supabase), dan kumpulkan laporan nyata dari warga.
- Buat akun admin di Supabase Auth, matikan pendaftaran publik, lalu daftarkan akun di `admin_users` (lihat `docs/OPERATIONS.md`).
- Kerjakan daftar "Dikerjakan pemilik" di `docs/SECURITY.md` (WAF, notifikasi, backup dan uji pulih).
