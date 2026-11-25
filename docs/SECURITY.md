# Keamanan

## Model akses
- Semua baca dan tulis data laporan lewat server memakai kunci rahasia Supabase.
- Peran `anon` dan `authenticated` tidak punya hak apa pun pada tabel. RLS aktif sebagai cadangan.
- Kunci rahasia hanya ada di variabel server, tidak pernah berawalan `NEXT_PUBLIC_`.
- Kunci rahasia melewati RLS, jadi izin diperiksa di kode: validasi skema, verifikasi Turnstile, dan batas nilai.

## Perlindungan form
- Validasi ulang di server (skema Zod), bukan hanya di browser.
- Turnstile diverifikasi di server. Tanpa kunci rahasia di produksi, semua kiriman ditolak.
- `submission_key` unik mencegah laporan ganda dari klik dua kali.
- Pasangan kantor dan layanan dijaga foreign key gabungan di basis data.
- Tanpa teks bebas dan tanpa identitas, sehingga tidak ada nama petugas atau data pribadi yang tersimpan.

- Pembatas laju: 10 laporan per jam per jaringan. Basis data hanya menyimpan hash SHA-256 bergaram dari IP, dan barisnya dihapus setelah dua hari. Bila basis data galat, kuota dianggap habis.
- Tanggal pengalaman dijaga lagi di basis data oleh pemicu (tidak di masa depan, tidak lebih dari 365 hari, zona WIB).
- Hak baca tulis diberikan eksplisit hanya ke `service_role` (migrasi keempat), karena proyek dibuat dengan opsi hak otomatis mati.
- Objek baru di skema `public` tidak otomatis terbuka untuk `anon` dan `authenticated`. Fungsi basis data hanya bisa dijalankan `service_role`.

## Panel admin
- Masuk lewat Supabase Auth (email dan kata sandi). Akun harus terdaftar di `admin_users`. Tidak ada pendaftaran mandiri, dan pendaftaran publik di Supabase Auth harus dimatikan.
- Setiap halaman dan aksi admin memeriksa sesi dan keanggotaan `admin_users` sendiri. `getUser` memvalidasi token ke server Auth.
- Moderasi dan pengaturan kantor memakai fungsi basis data yang mencatat log audit dalam transaksi yang sama. Tidak ada jalur ubah tanpa jejak.
- Cookie sesi HttpOnly, SameSite Lax, Secure di produksi. Pesan galat masuk sama untuk email tak dikenal, kata sandi salah, dan akun bukan admin.
- Laporan masuk langsung disetujui, lalu dimoderasi sesudahnya (tolak atau pulihkan).

- Header keamanan dipasang di `next.config.ts`. Rahasia hanya sebagai Secret di Worker, nilai publik saja di `wrangler.jsonc`, dan tes menjaganya.

## Batas yang diketahui
- Content-Security-Policy belum dipasang karena skrip Turnstile dan skrip Next.js perlu aturan nonce yang diuji di browser.
- Admin belum memakai MFA. Risikonya: kata sandi yang bocor memberi akses moderasi. Mitigasi sementara: kata sandi panjang dan unik, hanya satu atau dua akun admin. MFA TOTP dari Supabase Auth adalah pekerjaan lanjutan.
- Sesi admin tidak disegarkan otomatis (tanpa `proxy.ts`), jadi berakhir sekitar satu jam dan perlu masuk lagi.
- Pembatas laju bergantung pada header `cf-connecting-ip` dari Cloudflare. Di luar Cloudflare, pengirim tak dikenal berbagi satu kuota.
- Penyerang yang bisa melewati Turnstile masih bisa mengirim sampai batas laju per jaringan, dan bisa berganti jaringan. Moderasi sesudahnya lewat panel admin.
- Pelaporan sengaja palsu tidak bisa dicegah teknis sepenuhnya. Batas 5 laporan per kelompok mengurangi dampaknya.
