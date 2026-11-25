# Operasi

## Menyiapkan Supabase (sekali)
1. Buat proyek Supabase. Catat URL dan kunci rahasia (secret key).
2. Di folder proyek: `npx supabase login`, lalu `npx supabase link --project-ref <ref>`.
3. `npx supabase db push` menerapkan `supabase/migrations/*`. Ada empat migrasi: skema awal, tarif resmi dan statistik, pengerasan dan admin, lalu hak `service_role`. Saat membuat proyek, biarkan "Grant API access to new tables automatically" mati. Hasilnya tabel, hak akses, fungsi, dan data rujukan (layanan dan 3 kantor).
4. Buat situs Turnstile di dashboard Cloudflare. Isi site key dan secret key.
5. Isi variabel di `.env.local` (lokal) dan di pengaturan hosting (produksi) sesuai `.env.example`.

## Menyiapkan admin (sekali)
1. Di Supabase: Authentication, Providers, Email. Matikan pendaftaran publik (Allow new users to sign up). Isi kunci publik (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) di env.
2. Buat akun admin: Authentication, Users, Add user, centang Auto Confirm. Pakai kata sandi panjang dan unik.
3. Daftarkan di SQL editor (ganti email):
   `insert into public.admin_users (user_id) select id from auth.users where email = 'admin@contoh.id';`
4. Buka `/admin/masuk` dan masuk. Untuk mencabut akses: `delete from public.admin_users where user_id = '<id>';`
5. Isi `RATE_LIMIT_SALT` (teks acak minimal 16 karakter) di env produksi. Tanpanya, pengiriman laporan ditolak di produksi.

## Deploy ke Cloudflare (sekali, lalu otomatis)
Deploy berjalan lewat GitHub Actions (`.github/workflows/deploy.yml`): setiap push ke `main` menjalankan format, typecheck, lint, dan tes, lalu build dan deploy ke Cloudflare Workers.

1. **Repo GitHub**: buat repo publik, lalu `git init`, `git add .`, `git status` (pastikan `.env.local` TIDAK ada di daftar), `git commit`, dan push ke cabang `main`.
2. **Token Cloudflare**: dashboard Cloudflare, My Profile, API Tokens, Create Token, templat "Edit Cloudflare Workers". Salin token. Account ID ada di Workers & Pages, kolom kanan.
3. **GitHub Secrets**: repo, Settings, Secrets and variables, Actions, tambah `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID`.
4. **Deploy pertama**: push ke `main` (atau Actions, Deploy, Run workflow). Pada akhir tahap deploy muncul alamat `https://servilens.<subdomain>.workers.dev`.
5. **Turnstile**: dashboard Cloudflare, Turnstile, Add widget. Isi hostname alamat dari langkah 4, mode Managed. Salin site key dan secret key.
6. **Secrets di Worker**: Workers & Pages, servilens, Settings, Variables and Secrets, tambah sebagai **Secret**: `SUPABASE_SECRET_KEY`, `TURNSTILE_SECRET_KEY`, `RATE_LIMIT_SALT` (garam baru, jangan pakai yang lokal).
7. **Variabel publik**: (a) tambahkan di blok `vars` pada `wrangler.jsonc`: `NEXT_PUBLIC_SITE_URL` (alamat dari langkah 4) dan `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Variabel yang diisi lewat dashboard akan ditimpa oleh `wrangler.jsonc` saat deploy, jadi nilai publik cukup ditulis di file. (b) Tambahkan juga `NEXT_PUBLIC_SITE_URL` sebagai **Variable** (bukan Secret) di GitHub: repo, Settings, Secrets and variables, Actions, tab Variables, supaya halaman statis memakai alamat yang benar saat build. Lalu push lagi.
8. **Uji produksi**: ikuti bagian "Uji produksi" di `docs/QA-UAT.md`. Bersihkan data uji (SQL di bawah) sebelum tautan dikumpulkan.

Tanpa Turnstile (langkah 5 sampai 7), form laporan di produksi sengaja menolak semua kiriman.

Cadangan manual bila CI bermasalah: `npx wrangler login`, lalu `npm run deploy`.

Pembersihan data uji:
```sql
delete from public.admin_audit_log;
delete from public.reports;
delete from public.report_rate_limits;
```

## Menambah kantor
Tambahkan lewat SQL editor: insert ke `offices`, lalu ke `office_services`. Mengaktifkan dan menonaktifkan kantor sudah ada di `/admin/kantor`.

## Catatan
- Supabase Free dapat dijeda bila tidak aktif. Situs harus hidup sampai final 27 Januari 2027, jadi pantau proyeknya.
- Cadangkan basis data sebelum mengubah skema. Migrasi tidak dijalankan otomatis.
