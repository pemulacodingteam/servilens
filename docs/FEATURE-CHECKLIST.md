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
| BR-001 | Logo, favicon, gambar OG | IMPLEMENTED | NOT RUN | Cek tampilan di tab browser dan pratinjau tautan |

## Menunggu manusia
- Cek tarif, syarat, dan dasar hukum di `src/content/services.ts` ke dokumen aslinya.
- Cek nama kantor di migrasi, lengkapi standar waktu pelayanan tiap kantor.
- Jalankan ketiga migrasi, isi env (termasuk `RATE_LIMIT_SALT` dan kunci publik Supabase), dan kumpulkan laporan nyata dari warga.
- Buat akun admin di Supabase Auth, matikan pendaftaran publik, lalu daftarkan akun di `admin_users` (lihat `docs/OPERATIONS.md`).
