# Daftar uji manual UI/UX

Dijalankan pemilik proyek di browser sungguhan. Status awal: NOT RUN.

| Aksi | Hasil yang diharapkan |
| --- | --- |
| Buka `/#faq` langsung di tab baru | Judul FAQ terlihat tepat di bawah header, tidak tertutup |
| Refresh halaman saat berada di `/#cara-kerja` | Posisi tetap di Cara kerja, tidak melompat ke atas atau melenceng |
| Klik Masalah, Cara kerja, FAQ di header | Halaman bergulir halus, judul tidak tertutup header |
| Dari `/layanan`, klik Cara kerja di footer | Pindah ke beranda lalu ke bagian itu, tanpa muat ulang penuh |
| Refresh `/indeks`, `/lapor`, `/layanan/skck` | Halaman tidak kosong, tidak ada lompatan tata letak |
| Pindah antara halaman pendek dan panjang (desktop) | Isi halaman tidak bergeser ke samping |
| Lebar 375px, buka menu, tekan Escape | Menu tertutup, fokus kembali ke tombol menu |
| Lebar 375px, ketuk tombol Buka aplikasi | Masuk ke `/layanan` |
| Matikan jaringan lalu muat `/indeks` | Muncul pesan gagal dengan tombol Coba lagi, bukan layar putih |
| Kirim form laporan dengan isian salah | Ringkasan galat terlihat penuh (tidak tertutup bilah atas), isian tidak hilang |
| Tab dengan keyboard di seluruh halaman | Fokus selalu terlihat dan urutannya masuk akal |
| Di `/#faq`, klik logo Servilens di header | Gulir halus ke paling atas, alamat jadi `/` tanpa `#faq`, refresh tetap di atas |
| Dari `/layanan`, klik logo Servilens | Pindah ke beranda, posisi di atas |

## Panel admin dan pembatas laju

| Aksi | Hasil yang diharapkan |
| --- | --- |
| Buka `/admin` tanpa masuk | Diarahkan ke `/admin/masuk` |
| Masuk dengan email salah, lalu kata sandi salah | Pesan sama: "Email atau kata sandi salah." |
| Masuk dengan akun Auth yang tidak ada di `admin_users` | Ditolak dengan pesan yang sama, tidak ada sesi |
| Masuk dengan akun admin | Masuk ke `/admin`, email tampil di header (desktop) |
| Klik Tolak pada satu laporan | Status jadi Ditolak, tombol jadi Pulihkan, ada baris baru di Riwayat |
| Setelah menolak, buka `/indeks` | Laporan itu tidak lagi dihitung |
| Klik Pulihkan | Status kembali Disetujui, Riwayat bertambah |
| Buka `/admin/kantor`, nonaktifkan satu kantor | Kantor itu hilang dari form `/lapor` dan dari `/indeks`, laporan lama tetap ada |
| Saringan Ditolak dan tombol Berikutnya | Daftar sesuai saringan, halaman berganti, tombol bisa dipakai keyboard |
| Lebar 375px di `/admin` | Tabel menggulir di dalam kotaknya, halaman tidak bergeser ke samping |
| Klik Keluar lalu tombol Back browser | Tidak bisa melihat data admin, diarahkan ke login |
| Kirim 11 laporan dari satu jaringan dalam satu jam | Laporan ke-11 ditolak dengan pesan "Terlalu banyak laporan" |
| Buka `/robots.txt` | Memuat `Disallow: /admin` |

## Tampilan aplikasi warga dan dashboard admin

| Aksi | Hasil yang diharapkan |
| --- | --- |
| Buka `/layanan` | Judul "Mau mengurus apa?", kolom pencarian, kartu layanan. Tidak ada kartu angka ringkasan |
| Ketik "skck" di pencarian | Hanya kartu SKCK, teks "Menampilkan 1 dari 3 layanan" |
| Ketik "paspor" | Pesan "Belum ada layanan yang cocok", tidak ada kartu |
| Klik di mana saja pada kartu | Masuk ke halaman ketentuan layanan itu |
| Tab dengan keyboard ke kartu | Ada garis fokus yang jelas mengelilingi kartu |
| Lihat sidebar warga | Beranda, Layanan, Laporan pengalaman, Indeks Kejernihan, lalu Cara kerja dan Pertanyaan umum. Tidak ada daftar layanan dan tidak ada dua tautan beranda |
| Lebar 375px di `/layanan` | Satu kolom kartu, tidak ada geser samping, pencarian mudah diketik |
| Lihat `/admin` di desktop | Sidebar kiri (Laporan, Kantor, Riwayat), akun dan tombol Keluar di bawah sidebar |
| Lebar 375px di `/admin` | Bilah atas dengan logo dan Keluar, tab Laporan, Kantor, Riwayat di bawahnya |

## Uji produksi (setelah deploy)

| Aksi | Hasil yang diharapkan |
| --- | --- |
| Buka alamat workers.dev di jendela penyamaran | Beranda tampil, font dan logo benar, tidak ada galat di konsol |
| Buka `/layanan`, `/layanan/skck`, `/indeks` | Semua terbuka. `/indeks` menampilkan keadaan kosong yang jujur |
| Buka `/lapor`, selesaikan Turnstile, kirim satu laporan | Muncul konfirmasi, laporan terlihat di `/admin` |
| Kirim laporan lagi tanpa menyelesaikan Turnstile | Ditolak dengan pesan verifikasi |
| Buka `/admin` tanpa masuk | Diarahkan ke `/admin/masuk` |
| Masuk admin, Tolak lalu Pulihkan | Status berubah, `/admin/riwayat` bertambah |
| Buka `/robots.txt` dan `/sitemap.xml` | Ada, memuat alamat produksi (bukan localhost) |
| Lihat header respons (DevTools, Network) | Ada `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`. `/admin` ber-`Cache-Control: no-store` |
| Buka dari HP lebar 375px | Tidak ada geser samping, tombol mudah ditekan |
| Hapus data uji di SQL Editor | `reports` dan `admin_audit_log` kosong sebelum tautan dikumpulkan |
