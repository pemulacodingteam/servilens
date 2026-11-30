# Operasi

## Menyiapkan Supabase (sekali)

1. Buat proyek Supabase. Catat URL dan kunci rahasia (secret key).
2. Di folder proyek: `npx supabase login`, lalu `npx supabase link --project-ref <ref>`.
3. `npx supabase db push` menerapkan `supabase/migrations/*`. Ada sembilan migrasi: skema awal, tarif resmi dan statistik, pengerasan dan admin, hak `service_role`, pembatas laju masuk dan penjaga kantor aktif, layanan kependudukan dan kantor Malang Raya, karantina laporan, karantina lonjakan, lalu view progres menuju indeks (`office_service_report_counts`). Migrasi yang sudah pernah diterapkan dilewati otomatis, jadi `db push` aman diulang. Saat membuat proyek, biarkan "Grant API access to new tables automatically" mati. Hasilnya tabel, hak akses, fungsi, dan data rujukan (6 layanan dan 9 kantor).
4. Buat situs Turnstile di dashboard Cloudflare. Isi site key dan secret key.
5. Isi variabel di `.env.local` (lokal) dan di pengaturan hosting (produksi) sesuai `.env.example`.

## Menyiapkan admin (sekali)

1. Di Supabase: Authentication, Providers, Email. Matikan pendaftaran publik (Allow new users to sign up). Isi kunci publik (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) di env.
2. Buat akun admin: Authentication, Users, Add user, centang Auto Confirm. Pakai kata sandi panjang dan unik.
3. Daftarkan di SQL editor (ganti email):
   `insert into public.admin_users (user_id) select id from auth.users where email = 'admin@contoh.id';`
4. Buka `/admin/masuk` dan masuk dengan email dan kata sandi tadi. Karena tidak ada verifikasi dua langkah, kata sandi admin harus panjang, unik, dan tidak dibagikan lewat kanal terbuka.
5. Bila lupa kata sandi: Supabase, Authentication, Users, akun admin, kirim reset atau ganti kata sandi. Untuk mencabut akses admin: `delete from public.admin_users where user_id = '<id>';`
6. Isi `RATE_LIMIT_SALT` (teks acak minimal 16 karakter) di env produksi. Tanpanya, pengiriman laporan ditolak di produksi.

## Deploy ke Cloudflare (sekali, lalu otomatis)

Deploy berjalan lewat GitHub Actions (`.github/workflows/deploy.yml`): setiap push ke `main` menjalankan format, pemindai rahasia, typecheck, lint, dan tes, lalu build dan deploy. Job `audit` (npm audit) berjalan terpisah dan tidak menahan deploy ke Cloudflare Workers.

1. **Repo GitHub**: buat repo publik, lalu `git init`, `git add .`, `git status` (pastikan `.env.local` TIDAK ada di daftar), `git commit`, dan push ke cabang `main`.
2. **Token Cloudflare**: dashboard Cloudflare, My Profile, API Tokens, Create Token, templat "Edit Cloudflare Workers". Salin token. Account ID ada di Workers & Pages, kolom kanan.
3. **GitHub Secrets**: repo, Settings, Secrets and variables, Actions, tambah `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID`.
4. **Deploy pertama**: push ke `main` (atau Actions, Deploy, Run workflow). Pada akhir tahap deploy muncul alamat `https://servilens.<subdomain>.workers.dev`.
5. **Turnstile**: dashboard Cloudflare, Turnstile, Add widget. Isi hostname alamat dari langkah 4, mode Managed. Salin site key dan secret key.
6. **Secrets di Worker**: Workers & Pages, servilens, Settings, Variables and Secrets, tambah dengan tipe **Secret** (bukan Variable; Variable yang tidak ada di `wrangler.jsonc` bisa hilang saat deploy dan nilainya terlihat jelas di dashboard): `SUPABASE_SECRET_KEY`, `TURNSTILE_SECRET_KEY`, `RATE_LIMIT_SALT` (garam baru, jangan pakai yang lokal).
7. **Variabel publik**: (a) tambahkan di blok `vars` pada `wrangler.jsonc`: `NEXT_PUBLIC_SITE_URL` (alamat dari langkah 4) dan `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Variabel yang diisi lewat dashboard akan ditimpa oleh `wrangler.jsonc` saat deploy, jadi nilai publik cukup ditulis di file. (b) Tambahkan juga `NEXT_PUBLIC_SITE_URL` sebagai **Variable** (bukan Secret) di GitHub: repo, Settings, Secrets and variables, Actions, tab Variables, supaya halaman statis memakai alamat yang benar saat build. Lalu push lagi.
8. **Uji produksi**: ikuti bagian "Uji produksi" di `docs/QA-UAT.md`. Hapus laporan percobaan yang tidak diperlukan (Tolak di panel admin) sebelum tautan dikumpulkan. Data contoh untuk penjurian boleh tetap ada selama berlabel (lihat "Data contoh untuk penjurian" di bawah).

Tanpa Turnstile (langkah 5 sampai 7), form laporan di produksi sengaja menolak semua kiriman.

Cadangan manual bila CI bermasalah: `npx wrangler login`, lalu `npm run deploy`.

Bila repo juga tersambung ke Cloudflare Workers Builds (Workers & Pages, servilens, Settings, Builds), isi perintahnya seperti ini, jangan biarkan bawaan `npm run build` dan `npx wrangler deploy`:

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Build variable: `NEXT_PUBLIC_SITE_URL` (sama dengan langkah 7b)

Alasannya, `next build` saja tidak membuat folder `.open-next`, sehingga deploy gagal dengan pesan "Could not find compiled Open Next config". Jangan mengubah script `build` di `package.json` menjadi `opennextjs-cloudflare build`, karena perintah itu memanggil script `build` dan akan berulang tanpa akhir. Pakai satu jalur deploy saja (GitHub Actions atau Workers Builds) supaya tidak ada dua deploy bersamaan.

Data contoh untuk penjurian: `scripts/demo-data.sql` boleh dipasang agar indeks terlihat hidup selama penjurian, selama `DEMO_DATA_NOTICE.enabled` di `src/config/demo-data.ts` bernilai `true` (catatan "Data contoh" tampil di `/indeks` dan halaman kantor). Setelah lomba selesai: jalankan `scripts/demo-data-cleanup.sql` (hanya menghapus data contoh, laporan asli aman), ubah `enabled` menjadi `false`, lalu deploy lewat CI. Perubahan ini tidak memerlukan migrasi atau variabel lingkungan baru.

Pembersihan seluruh data uji (menghapus SEMUA laporan, termasuk data contoh dan laporan asli, jadi hanya untuk lingkungan uji):

```sql
delete from public.admin_audit_log;
delete from public.reports;
delete from public.report_rate_limits;
```

## Keamanan operasional

Daftar yang tidak bisa dikerjakan dari kode (rinciannya di `docs/SECURITY.md`):

1. Cloudflare: aktifkan WAF, Bot Fight Mode, dan aturan rate limiting untuk `/admin/masuk` dan `/lapor`. Pasang notifikasi (error Worker, sertifikat) ke email yang dipantau.
2. GitHub: aktifkan Dependabot alerts dan security updates, dan pastikan PR Dependabot dibaca tiap minggu. Akun GitHub, Cloudflare, dan Supabase memakai MFA.
3. Backup: jalankan `npx supabase db dump -f cadangan.sql` berkala dan simpan di tempat terpisah. Uji pulihkan ke proyek Supabase kosong sebelum final, karena cadangan yang belum pernah dipulihkan belum terbukti.
4. Rotasi rahasia: buat kunci baru di Supabase atau Turnstile, ubah Secret di Worker, lalu cabut yang lama. Mengganti `RATE_LIMIT_SALT` mereset semua kuota.
5. Saat ada insiden: matikan akses lebih dulu (cabut baris `admin_users` atau putar kunci), simpan log Workers Logs, perbaiki, lalu catat di `docs/CHANGELOG.md`.

## Menambah kantor

Tambahkan lewat SQL editor: insert ke `offices`, lalu ke `office_services`. Mengaktifkan dan menonaktifkan kantor sudah ada di `/admin/kantor`.

## Catatan

- Supabase Free dapat dijeda bila tidak aktif. Situs harus hidup sampai final 27 Januari 2027, jadi pantau proyeknya.
- Cadangkan basis data sebelum mengubah skema. Migrasi tidak dijalankan otomatis.
