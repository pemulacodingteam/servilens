# Keamanan

Acuan: Niconsite Modern Website Security Standard. Dokumen ini mencatat apa
yang sudah ada di kode, apa yang harus dikerjakan pemilik di dashboard, dan
batas yang masih diketahui. Status "diimplementasikan" berarti kode sudah
ditulis dan ditinjau secara statis, bukan berarti sudah diuji. Servilens tidak
dijanjikan 100% aman.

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
- Laporan hanya bisa masuk ke kantor yang aktif (pemicu di basis data, migrasi kelima).
- Tanpa teks bebas dan tanpa identitas, sehingga tidak ada nama petugas atau data pribadi yang tersimpan.
- Pembatas laju tambahan per jaringan per kelompok (kantor, layanan, keperluan): 3 laporan per hari, memakai hash bergaram dari gabungan IP dan kelompok (tabel `rate_limit_hits`). Pembatas laju: 10 laporan per jam per jaringan. Basis data hanya menyimpan hash SHA-256 bergaram dari IP, dan barisnya dihapus setelah dua hari. Bila basis data galat, kuota dianggap habis.
- Di produksi hanya `cf-connecting-ip` yang dipercaya. `x-forwarded-for` bisa dipalsukan klien, jadi diabaikan di produksi.
- Tanggal pengalaman dijaga lagi di basis data oleh pemicu (tidak di masa depan, tidak lebih dari 365 hari, zona WIB).
- Hak baca tulis diberikan eksplisit hanya ke `service_role` (migrasi keempat), karena proyek dibuat dengan opsi hak otomatis mati.
- Objek baru di skema `public` tidak otomatis terbuka untuk `anon` dan `authenticated`. Fungsi basis data hanya bisa dijalankan `service_role`.

## Panel admin

- Masuk lewat Supabase Auth (email dan kata sandi). Verifikasi dua langkah sengaja tidak dipakai (keputusan pemilik), sehingga kekuatan kata sandi dan batas laju menjadi penjaga utama. Akun harus terdaftar di `admin_users`. Tidak ada pendaftaran mandiri, dan pendaftaran publik di Supabase Auth harus dimatikan.
- Masuk dibatasi laju per jaringan (20 per 15 menit) dan per akun (10 per 15 menit), diperiksa sebelum kata sandi. Yang disimpan hanya hash bergaram dan galat basis data berarti ditolak.
- Setiap halaman dan aksi admin memeriksa sesi dan keanggotaan `admin_users` sendiri. `getUser` memvalidasi token ke server Auth.
- Moderasi dan pengaturan kantor memakai fungsi basis data yang mencatat log audit dalam transaksi yang sama. Tidak ada jalur ubah tanpa jejak.
- Cookie sesi HttpOnly, SameSite Lax, Secure di produksi, Path `/admin`, dan Max-Age 3600 detik (batas mutlak satu jam, sama dengan umur token akses). Pesan galat masuk sama untuk email tak dikenal, kata sandi salah, dan akun bukan admin.
- Log keamanan terstruktur: `admin.login_failed`, `admin.login_throttled`, `admin.login_succeeded`. Isinya tag jaringan (12 karakter pertama hash bergaram) atau id akun, tidak pernah email, kata sandi, atau IP.
- Laporan masuk langsung disetujui, lalu dimoderasi sesudahnya (tolak atau pulihkan).

## Header dan transport

- HSTS satu tahun dengan `includeSubDomains`. Tanpa `preload` sampai domain final dan HTTPS stabil.
- Content-Security-Policy dipasang di produksi: `default-src 'self'`, skrip dan iframe Turnstile hanya dari `challenges.cloudflare.com`, `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`. Tidak ada `unsafe-eval`.
- Juga: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` yang mematikan kamera, mikrofon, dan geolokasi. `/admin` ber-`Cache-Control: no-store`.
- CORS: tidak ada header CORS, jadi hanya situs sendiri yang boleh memanggil. Server Action Next.js memeriksa asal permintaan.
- Rahasia hanya sebagai Secret di Worker, nilai publik saja di `wrangler.jsonc`, dan tes menjaganya.

## Proteksi gambar

- Gambar publik yang ingin dikurangi kemudahan diambilnya dipasang sebagai `background-image` lewat `ProtectedImage` (muat langsung) atau `LazyProtectedImage` (muat saat mendekati layar), dengan overlay transparan, `user-select: none`, dan `-webkit-user-drag: none`. Makna gambar tetap tersedia lewat `role="img"` dan `aria-label`, atau `aria-hidden` bila dekoratif.
- Ini friksi UI, bukan perlindungan. URL gambar tetap terlihat di DevTools, dan tangkapan layar tidak bisa dicegah. Tidak ada gambar yang 100% tidak bisa diambil.
- Konteks menu tidak dimatikan secara global. Fokus, keyboard, zoom, dan pembaca layar tidak diubah.
- Saat ini tidak ada gambar privat. Bila nanti ada: simpan di bucket privat dan sajikan lewat signed URL berumur pendek, jangan taruh di `public/`.
- Dikerjakan pemilik: hotlink protection di Cloudflare (aktifkan hanya bila tidak merusak pratinjau tautan, OG image, dan SEO, dengan allowlist domain tepercaya), pemantauan penyalahgunaan (reverse image search, TinEye), dan menyimpan bukti kepemilikan untuk takedown.
- Watermark opsional dan belum dipakai.

## Rantai pasok dan CI

- Semua dependensi dipatok ke versi persis di `package.json` dan `package-lock.json`. CI memakai `npm ci`.
- `npm run scan:secrets` memindai pola kunci di berkas proyek dan ikut `verify:quick`.
- Job `audit` di CI menjalankan `npm audit --audit-level=high`. Job ini tidak menahan deploy, hasilnya dibaca di tab Actions.
- Dependabot mingguan untuk npm dan GitHub Actions (`.github/dependabot.yml`). Tiap pembaruan lewat pull request dan CI.
- Checkout di CI tanpa menyimpan kredensial, dan izin workflow hanya `contents: read`.

## Dikerjakan pemilik (tidak bisa dari kode)

- Pakai kata sandi admin yang panjang dan unik (pengelola kata sandi), dan jangan membagikannya lewat kanal terbuka. Tanpa MFA, kata sandi yang bocor berarti akses penuh ke panel.
- Matikan pendaftaran publik Supabase Auth.
- Aktifkan Cloudflare WAF, Bot Fight Mode, dan aturan rate limiting untuk `/admin/masuk` dan `/lapor` di dashboard Cloudflare.
- Pasang notifikasi Cloudflare dan GitHub (error Worker, sertifikat, advisori Dependabot) ke email yang dipantau.
- Pakai email pemulihan dengan MFA untuk akun GitHub, Cloudflare, dan Supabase.
- Backup: Supabase Free tidak menyediakan backup harian terjadwal. Ekspor basis data berkala (`supabase db dump`) dan uji pulihnya di proyek terpisah sebelum final.
- Putar (rotate) `SUPABASE_SECRET_KEY`, `TURNSTILE_SECRET_KEY`, dan `RATE_LIMIT_SALT` bila ada kecurigaan bocor. Mengganti `RATE_LIMIT_SALT` mereset semua kuota.
- Jaga lingkungan terpisah: proyek Supabase dan Worker untuk uji tidak dipakai bersama data produksi.

## Batas yang diketahui

- CSP masih memakai `'unsafe-inline'` untuk skrip dan gaya. Skrip inline bawaan Next.js butuh nonce per permintaan lewat `proxy.ts`, dan dukungannya di OpenNext Cloudflare belum diuji. CSP ini tetap membatasi sumber skrip luar, objek, base tag, bingkai, dan tujuan form, tetapi tidak menghentikan XSS inline. Langkah berikutnya: nonce, lalu hapus `'unsafe-inline'` dari `script-src`. CSP belum diuji di browser: cek konsol saat `/lapor` (Turnstile) dibuka. `img-src` masih mengizinkan `data:` yang dulu dipakai kode QR MFA, bisa dikencangkan setelah diuji di browser.
- Sesi admin tidak disegarkan otomatis (tanpa `proxy.ts`), jadi berakhir sekitar satu jam dan perlu masuk lagi. Karena itu tidak ada batas diam (idle) terpisah, batas mutlak satu jam yang berlaku.
- Tanpa verifikasi dua langkah, pencurian atau penebakan kata sandi admin langsung membuka panel. Mitigasi: batas laju, kata sandi kuat, sesi satu jam. Bila risiko ini tidak lagi bisa diterima, pasang kembali MFA atau pakai gerbang akses (misalnya Cloudflare Access) di depan `/admin`.
- Pembatas laju bergantung pada header `cf-connecting-ip` dari Cloudflare. Di luar Cloudflare, pengirim tak dikenal berbagi satu kuota.
- Penyerang yang bisa melewati Turnstile masih bisa mengirim sampai batas laju per jaringan, dan bisa berganti jaringan. Moderasi sesudahnya lewat panel admin.
- Batas masuk per akun bisa dipakai pihak luar untuk mengunci login admin selama 15 menit. Ini pertukaran yang disengaja terhadap tebakan kata sandi.
- Pelaporan sengaja palsu tidak bisa dicegah teknis sepenuhnya karena laporan anonim dan tanpa bukti. Yang dilakukan adalah membuatnya sulit, kecil dampaknya, dan mudah terlihat: minimal 5 laporan sebelum angka tampil, nilai tengah (bukan rata-rata), pembatas per jaringan, Turnstile, pemeriksaan kewajaran angka (laporan ditahan bila biaya jauh di atas tarif atau proses lebih dari 30 hari), karantina lonjakan (lebih dari 3 laporan per kelompok per jam atau lebih dari 8 per 24 jam ditahan), moderasi admin dengan jejak audit, dan bahasa yang menyebut data sebagai pengalaman warga, bukan hasil pemeriksaan.
- Situs tiruan: hasil pencarian untuk kanal pengaduan Polri memuat banyak situs tiruan (domain `.life`, `.com`) yang meniru tampilan resmi dan memasang nomor WhatsApp contoh. Karena itu `complaint.test.ts` hanya mengizinkan host `.go.id` dari daftar yang dicek manual, dan alamat kanal tidak boleh diambil dari hasil pencarian tanpa dicocokkan dengan situs instansi pemerintah. Pelajaran dari Dumas Polri: domain lama masih ditulis di banyak sumber padahal sudah mati, jadi setiap alamat kanal harus dibuka sendiri di browser sebelum dikumpulkan (`npm run check:links` membantu).
- Kanal pengaduan di panel tindak lanjut adalah tautan keluar dan nomor yang ditulis tangan di `complaint-channels.ts`, bukan input pengguna. Tautan luar memakai `rel="noopener noreferrer"`, tidak ada data warga yang dikirim ke kanal itu, dan skema menolak tautan non-https. Risiko utamanya nomor atau alamat yang kedaluwarsa atau salah, yang bisa mengarahkan warga ke pihak tidak resmi, jadi tiap kanal wajib bersumber, ada tes yang mencocokkan nomor dengan tautan telepon dan WhatsApp, dan tampilan mengingatkan agar memakai situs resmi instansi. Tinjau ulang semua kanal sebelum tautan dikumpulkan dan sebelum final.
- Halaman per kantor (`/indeks/[slug]`) memakai data dan batas yang sama dengan `/indeks`: kelompok di bawah 5 laporan hanya tampil sebagai tahap kasar, tidak pernah angka. Slug dari alamat diperiksa dengan aturan yang sama dengan basis data (huruf kecil, angka, tanda hubung, maksimal 100 karakter) sebelum query, query memakai parameter, dan kantor nonaktif atau tak dikenal menghasilkan 404 tanpa membedakan keduanya. Tombol Bagikan hanya membaca alamat halaman di browser, membuang query dan fragmen, menolak skema selain http dan https, dan tidak mengirim apa pun ke server.
- Progres menuju indeks hanya menampilkan tahap kasar (baru mulai atau hampir cukup), tidak pernah jumlah laporan atau sisa yang dibutuhkan, karena angka itu memberi tahu penyerang berapa laporan palsu lagi yang cukup untuk memunculkan skor. Tipe data yang sampai ke tampilan tidak memuat angka, urutan kartu memakai tahap lalu nama, dan view basis datanya hanya bisa dibaca `service_role`. Sisa risiko yang diterima: pengunjung tahu kombinasi mana yang sudah punya laporan.
- Sisa risiko yang diterima: penyerang yang sabar dan memakai banyak jaringan masih bisa menyisipkan laporan wajar yang dihitung (paling banyak 8 per kelompok per hari). Bukti pernah mengurus layanan sengaja tidak diwajibkan karena menambah data pribadi dan tidak bisa diverifikasi tanpa kerja sama instansi. Kerja sama verifikasi dengan instansi dicatat sebagai peta jalan.
- Tidak ada pemantauan dan peringatan otomatis di dalam aplikasi. Log keamanan ada di Cloudflare Workers Logs (observability aktif), pemantauannya dikerjakan pemilik.
