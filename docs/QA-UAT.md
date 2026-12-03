# Daftar uji manual UI/UX

Daftar uji manual yang dijalankan di browser sungguhan. Tiap baris berisi aksi dan hasil yang diharapkan.

| Aksi                                               | Hasil yang diharapkan                                                           |
| -------------------------------------------------- | ------------------------------------------------------------------------------- |
| Buka `/#faq` langsung di tab baru                  | Judul FAQ terlihat tepat di bawah header, tidak tertutup                        |
| Refresh halaman saat berada di `/#cara-kerja`      | Posisi tetap di Cara kerja, tidak melompat ke atas atau melenceng               |
| Klik Masalah, Cara kerja, FAQ di header            | Halaman bergulir halus, judul tidak tertutup header                             |
| Refresh `/indeks`, `/lapor`, `/layanan/skck`       | Halaman tidak kosong, tidak ada lompatan tata letak                             |
| Pindah antara halaman pendek dan panjang (desktop) | Isi halaman tidak bergeser ke samping                                           |
| Lebar 375px, buka menu, tekan Escape               | Menu tertutup, fokus kembali ke tombol menu                                     |
| Lebar 375px di `/layanan`, `/lapor`, `/indeks`     | Bilah navigasi bawah tampil, item aktif berwarna biru dan sesuai halaman        |
| Lebar 375px, ketuk Lapor, Indeks, Layanan di bawah | Pindah halaman, bilah tetap di bawah, tidak menutupi baris terakhir konten      |
| Lebar 375px di `/layanan/skck`                     | Bilah atas punya tombol kembali ke Layanan, tab Layanan di bawah tetap aktif    |
| Lebar 375px, ketuk logo di bilah atas `/layanan`   | Pindah ke beranda situs                                                         |
| Lebar 375px, fokus kolom paling bawah di `/lapor`  | Kolom terlihat penuh, tidak tertutup bilah bawah                                |
| Lebar 1280px di `/layanan`                         | Sidebar tampil, bilah bawah dan logo bilah atas tidak tampil                    |
| Lebar 375px, ketuk tombol Buka aplikasi            | Masuk ke `/layanan`                                                             |
| Matikan jaringan lalu muat `/indeks`               | Muncul pesan gagal dengan tombol Coba lagi, bukan layar putih                   |
| Kirim form laporan dengan isian salah              | Ringkasan galat terlihat penuh (tidak tertutup bilah atas), isian tidak hilang  |
| Tab dengan keyboard di seluruh halaman             | Fokus selalu terlihat dan urutannya masuk akal                                  |
| Di `/#faq`, klik logo Servilens di header          | Gulir halus ke paling atas, alamat jadi `/` tanpa `#faq`, refresh tetap di atas |
| Dari `/layanan`, klik logo Servilens               | Pindah ke beranda, posisi di atas                                               |

## Draf form laporan

| Aksi                                                                     | Hasil yang diharapkan                                                                      |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Isi layanan, kantor, dan biaya di `/lapor`, lalu refresh                 | Semua pilihan dan isian kembali. Tulisan di bawah tombol: "Isian terakhirmu dipulihkan..." |
| Isi sebagian, ketuk Layanan di bawah (HP), lalu kembali ke Lapor         | Isian masih ada                                                                            |
| Isi sebagian, pindah ke tab browser lain, kembali                        | Isian masih ada                                                                            |
| Isi sebagian, tutup tab, buka `/lapor` lagi                              | Isian masih ada                                                                            |
| Ganti layanan setelah memilih kantor                                     | Kantor dan keperluan kosong lagi. Tanggal, biaya, dan lama proses tetap                    |
| Buka `/lapor?layanan=skck` saat draf berisi layanan lain                 | Layanan SKCK terpilih. Tanggal, biaya, dan lama proses dari draf tetap                     |
| Kirim isian yang salah                                                   | Galat tampil, isian tidak hilang, refresh tetap memulihkannya                              |
| Kirim laporan sampai muncul "Terima kasih"                               | Draf terhapus: ketuk Kirim laporan lain, form kosong. Refresh tetap kosong                 |
| Ketuk Kosongkan isian                                                    | Semua kolom kosong, refresh tetap kosong, tombol Kosongkan hilang                          |
| Ubah tanggal komputer ke 8 hari ke depan, buka `/lapor`                  | Draf lama tidak dipulihkan (kedaluwarsa tujuh hari)                                        |
| Di DevTools, ubah isi `servilens:lapor-draft:v1` jadi teks acak, refresh | Form kosong dan berfungsi, tidak ada galat di konsol                                       |
| Blokir penyimpanan situs di pengaturan browser, isi dan kirim form       | Form tetap bisa dikirim, hanya tidak memulihkan isian                                      |
| Buka `/lapor` dengan koneksi lambat                                      | Tidak ada peringatan hydration di konsol. Isian terisi sesaat setelah halaman interaktif   |

## Cek biaya instan

| Aksi                                                          | Hasil yang diharapkan                                                                          |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Buka `/layanan/perpanjangan-sim`, pilih SIM A, ketik `150000` | Kotak kuning: lebih tinggi Rp70.000, daftar biaya di luar tarif muncul, ada tautan ke `/lapor` |
| Ubah angka jadi `80.000`                                      | Kotak hijau: tidak lebih dari tarif resmi. Hasil berubah tanpa menekan tombol                  |
| Ketik angka tanpa memilih keperluan                           | Muncul petunjuk pilih keperluan dulu, belum ada hasil                                          |
| Ketik `abc` atau `80,000`                                     | Pesan galat merah kecil, kolom bertanda tidak valid                                            |
| Kosongkan kolom                                               | Hasil hilang, tidak ada loncatan tata letak yang mengganggu                                    |
| Buka `/layanan/ktp-el`, ketik `5000`                          | Teks menyebut layanan ini tidak dipungut biaya menurut sumber di halaman                       |
| Buka di 320 px dan 1280 px                                    | Tidak ada geser samping. Dua kolom di desktop, satu kolom di HP                                |
| Ketuk kolom dari iPhone                                       | Halaman tidak membesar sendiri                                                                 |
| Tab dengan keyboard lalu nyalakan pembaca layar               | Fokus terlihat, hasil dibacakan saat berubah                                                   |
| Buka DevTools, tab Network, ketik angka                       | Tidak ada permintaan jaringan baru saat mengetik                                               |

## Progres menuju indeks

| Aksi                                                                     | Hasil yang diharapkan                                                                        |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Jalankan `db push --remote`, buka `/indeks` saat belum ada laporan       | Halaman kosong yang jujur, tanpa bagian Menuju indeks, tanpa galat                           |
| Kirim 1 laporan wajar ke satu kantor, layanan, dan keperluan, muat ulang | Bagian Menuju indeks memuat kartu itu dengan label "Baru mulai"                              |
| Tambah laporan sampai 3 (batas laju dan Turnstile tetap berlaku)         | Label kartu menjadi "Hampir cukup", urutan kartu berdasarkan tahap lalu nama                 |
| Lihat sumber halaman (Ctrl+U) dan cari angka jumlah laporan              | Tidak ada angka jumlah atau sisa laporan di mana pun di HTML                                 |
| Klik Laporkan pada kartu                                                 | Terbuka `/lapor` dengan layanannya sudah terpilih                                            |
| Tambah laporan sampai 5                                                  | Kartu hilang dari Menuju indeks dan kelompok itu masuk indeks dengan label Data awal         |
| Kirim laporan yang ditahan (biaya sangat tinggi)                         | Tahap kartu tidak berubah sebelum admin menyetujui                                           |
| Buat lebih dari 6 kelompok yang sedang terisi                            | Hanya 6 kartu, ada kalimat "Masih ada N layanan lain yang sudah mulai terisi"                |
| Buka di 320 px dan 1280 px                                               | Satu kolom di HP, dua kolom di layar lebar, nama panjang tidak menabrak, tanpa geser samping |
| Tab dengan keyboard dan nyalakan pembaca layar                           | Tautan terbaca "Laporkan SKCK di (nama kantor)", segmen bilah dilewati karena dekoratif      |
| Buka `/indeks` sebelum migrasi diterapkan (lingkungan uji)               | Indeks tetap tampil, bagian progres tidak ada, log memuat `stats.progress_failed`            |

## Daftar dokumen bisa dicentang dan dicetak

| Aksi                                                  | Hasil yang diharapkan                                                                                                              |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Buka `/layanan/perpanjangan-sim`, centang dua dokumen | Hitungan berubah "2 dari N dokumen siap", teks dokumen tercentang menjadi lebih pudar                                              |
| Muat ulang halaman                                    | Centang bertahan, tidak ada peringatan hidrasi di konsol                                                                           |
| Buka layanan lain                                     | Daftar layanan itu tidak ikut tercentang                                                                                           |
| Klik Kosongkan centang                                | Semua centang hilang dan tombolnya ikut hilang                                                                                     |
| Centang semuanya                                      | Pesan "Semua dokumen sudah siap" berwarna hijau                                                                                    |
| Klik Cetak daftar, lihat pratinjau cetak              | Hanya judul layanan, catatan sumber, dan daftar dokumen (centang ikut tercetak). Tanpa sidebar, bilah atas, panel lain, dan tombol |
| Pratinjau cetak di HP (ukuran kertas A4)              | Tidak ada bilah bawah, teks tidak terpotong, tidak ada halaman kosong                                                              |
| Nonaktifkan penyimpanan situs di browser lalu centang | Centang tetap bekerja selama halaman terbuka, tanpa galat                                                                          |
| Tab dengan keyboard lalu tekan Spasi pada kotak       | Fokus terlihat, spasi mencentang, label bisa diklik di seluruh barisnya (tinggi minimal 44 px)                                     |
| Pembaca layar                                         | Kotak dibacakan dengan nama dokumen dan statusnya, hitungan diumumkan saat berubah                                                 |

## Jalur tindak lanjut resmi

| Aksi                                                                                 | Hasil yang diharapkan                                                                           |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Buka `/layanan/perpanjangan-sim`, lihat panel "Kalau diminta lebih dari tarif resmi" | Ada tiga langkah, kartu Dumas Presisi Polri, SP4N-LAPOR!, dan Ombudsman, plus daftar sumber     |
| Buka `/layanan/ktp-el`                                                               | Kartu pertama Halo Dukcapil dan Lapor Kemendagri, bukan Polri                                   |
| Jalankan `npm run check:links` dari komputer di Indonesia                            | Tidak ada FAIL. Setiap WARN dibuka manual di browser dan dicatat hasilnya                       |
| Klik "Buka situs resmi" pada setiap kartu di setiap layanan                          | Situs terbuka di tab baru dan benar milik instansinya (catat bila ada yang mati atau berpindah) |
| Klik Telepon dan WhatsApp pada kartu Dukcapil dan Ombudsman                          | Aplikasi telepon dan WhatsApp terbuka dengan nomor yang sama dengan yang tertulis               |
| Cocokkan nomor dengan situs resmi masing-masing lembaga                              | Nomor sama. Bila berbeda, perbarui `complaint-channels.ts`                                      |
| Di cek biaya, isi angka di atas tarif resmi lalu klik "Lihat ke mana bisa mengadu"   | Halaman menggulir ke panel dan judulnya tidak tertutup bilah atas                               |
| Buka di 320 px dan 1280 px                                                           | Tidak ada geser samping, nama kanal panjang tidak menabrak, tautan bisa diketuk (44 px)         |
| Pembaca layar                                                                        | Tautan luar dibacakan dengan "buka di tab baru", langkah terbaca sebagai daftar bernomor        |
| Cetak halaman layanan                                                                | Panel tindak lanjut tidak ikut tercetak                                                         |

## Halaman per kantor dan tombol Bagikan

| Aksi                                                                                    | Hasil yang diharapkan                                                                        |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Buka `/indeks` saat ada kantor dengan indeks, klik "Buka halaman kantor"                | Terbuka `/indeks/<slug>` dengan judul kantor, kota, dan kartu indeks yang sama               |
| Buka `/indeks/<slug>` kantor yang belum punya indeks                                    | Panel "Belum ada indeks untuk kantor ini", tanpa angka, dan tahap Menuju indeks bila ada     |
| Buka `/indeks/slug-ngawur`, `/indeks/ABC`, dan `/indeks/a%2Fb`                          | Halaman 404, tidak ada galat server                                                          |
| Nonaktifkan satu kantor di basis data lalu buka slug-nya (lingkungan uji)               | 404, dan kantor itu tidak muncul di `/indeks`                                                |
| Klik Bagikan di HP (Chrome Android atau Safari iOS)                                     | Menu bagikan bawaan terbuka dengan judul, teks, dan tautan bersih (tanpa query atau fragmen) |
| Batalkan menu bagikan                                                                   | Tidak ada pesan galat                                                                        |
| Klik Bagikan di desktop tanpa menu bagikan                                              | Muncul "Tautan disalin", tempel di kolom lain menghasilkan alamat halaman itu                |
| Buka lewat `http` biasa non-localhost dan klik Bagikan                                  | Pesan "Tidak bisa menyalin otomatis" bila papan klip diblokir, tombol tetap berfungsi        |
| Tombol kembali di bilah atas dari halaman kantor                                        | Kembali ke `/indeks`                                                                         |
| Lihat sumber halaman kantor (Ctrl+U), cari angka jumlah laporan kelompok di bawah batas | Tidak ada angka jumlah atau sisa laporan untuk kelompok yang belum penuh                     |
| Buka di 320 px dan 1280 px                                                              | Tidak ada geser samping, nama kantor panjang tidak menabrak                                  |
| Pembaca layar pada kartu di `/indeks`                                                   | Tautan terbaca "Buka halaman kantor (nama kantor)"                                           |

## Dashboard HP

| Aksi                                                                                | Hasil yang diharapkan                                                                                             |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Buka `/indeks` di 375px (perlu data)                                                | Urutan: judul, tiga kartu angka sebaris, skor gabungan, grafik blok, skor per kantor, per kantor, Cara menghitung |
| Lihat tiga kartu angka di 320px                                                     | Label membungkus dua baris tanpa menimpa angka. Tidak ada catatan, mini grafik, atau tautan di kartu              |
| Lihat judul bilah atas di 320px di `/lapor`                                         | Judul "Lapor" dan lencana "Bukan situs resmi" tidak bertabrakan dan tidak terpotong                               |
| Lihat Cara menghitung di 375px                                                      | Panel tertutup dengan panah. Ketuk membuka, ketuk lagi menutup. Bisa dengan keyboard (Enter atau Spasi)           |
| Lihat Cara menghitung di 1280px                                                     | Panel langsung terbuka, judul tidak bisa dilipat                                                                  |
| Lihat kartu per kantor di 375px                                                     | Cincin, nama, jumlah laporan, dan label pita tidak menimpa. Empat angka rapi dua kolom tanpa kotak                |
| Lihat heatmap skor per kantor di 375px                                              | Tanpa angka sumbu di atas. Nama dan skor satu baris, sel di bawahnya, tanpa geser samping                         |
| Arahkan kursor ke tiap kolom grafik blok di 1280px (nama kantor pendek dan panjang) | Tinggi kartu rincian dan grafik tidak berubah sama sekali, tidak ada lompatan tata letak                          |
| Lihat grafik blok di 375px                                                          | Urutkan dan Unduh CSV sebaris, legenda di bawahnya. Geser samping hanya di dalam grafik                           |
| Lihat `/layanan` di 375px                                                           | Kartu berupa baris: ikon, nama, panah. Instansi dan teks ajakan tidak tampil                                      |
| Ukur jarak tepi halaman di HP dan antarbagian                                       | Tepi 16px, antarbagian 24px, jarak antarkartu 12px atau 16px                                                      |
| Ketuk semua tombol, tab bawah, dan tautan di HP                                     | Tiap target setidaknya 44px. Ada respons saat ditekan                                                             |
| Tab dengan keyboard di `/indeks`, `/layanan`, `/lapor`                              | Fokus terlihat di semua tombol, tab bawah, ringkasan panel, dan kolom isian                                       |
| Aktifkan kurangi gerak di sistem operasi                                            | Tidak ada animasi masuk, angka langsung final                                                                     |
| Perbesar teks ke 200 persen di `/indeks` dan `/lapor`                               | Tidak ada teks menimpa atau terpotong, tidak ada geser samping di tingkat halaman                                 |
| Putar HP ke mendatar di `/lapor`                                                    | Form tetap terbaca, tombol bawah tidak menutupi kolom yang difokuskan                                             |

## Karantina laporan (cek kewajaran angka)

| Aksi                                                                   | Hasil yang diharapkan                                                                    |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Kirim laporan wajar (biaya mendekati tarif resmi, proses beberapa jam) | Pesan "Terima kasih, laporanmu tercatat." Di `/admin` berstatus Disetujui                |
| Kirim biaya Rp 9.000.000 untuk layanan tarif Rp 75.000                 | Pesan menyebut laporan diperiksa dulu. Di `/admin` berstatus Ditahan dengan alasan biaya |
| Kirim lama proses 60 hari                                              | Berstatus Ditahan dengan alasan "Proses sangat lama"                                     |
| Lihat `/indeks` setelah laporan ditahan                                | Laporan ditahan tidak ikut dihitung di angka mana pun                                    |
| Di `/admin` ketuk Setujui pada laporan ditahan                         | Status jadi Disetujui, ikut dihitung di indeks, tercatat di Riwayat                      |
| Di `/admin` ketuk Tolak pada laporan ditahan                           | Status jadi Ditolak, tidak dihitung, tercatat di Riwayat                                 |
| Buka `/admin?status=pending`                                           | Hanya laporan ditahan yang tampil, kartu Ditahan menunjukkan jumlahnya                   |
| Kirim ulang formulir yang sama (kunci sama) setelah laporan ditahan    | Tidak membuat laporan kedua                                                              |

## Karantina lonjakan

| Aksi                                                                                | Hasil yang diharapkan                                                            |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Kirim 3 laporan wajar ke kantor, layanan, dan keperluan yang sama dalam 1 jam       | Ketiganya Disetujui                                                              |
| Kirim laporan ke-4 ke kelompok yang sama dalam jam yang sama                        | Berstatus Ditahan dengan alasan Lonjakan laporan. Pesan ke warga: diperiksa dulu |
| Kirim laporan ke kelompok lain (keperluan atau kantor berbeda) pada waktu yang sama | Tetap Disetujui (hitungan per kelompok)                                          |
| Tolak laporan ke-4 yang ditahan, lalu kirim laporan wajar baru ke kelompok itu      | Laporan baru Disetujui bila di bawah batas (yang ditolak tidak dihitung)         |
| Kirim 9 laporan ke satu kelompok dalam 24 jam (jarak tiap jam)                      | Laporan ke-9 Ditahan dengan alasan Lonjakan laporan                              |
| Kirim dua laporan bersamaan dari dua tab pada kelompok yang sudah berisi 2 laporan  | Tidak ada lebih dari 3 Disetujui pada jam itu (hitungan dikunci per kelompok)    |

## Label tingkat data

| Aksi                                                  | Hasil yang diharapkan                                                 |
| ----------------------------------------------------- | --------------------------------------------------------------------- |
| Lihat kelompok dengan 5 sampai 9 laporan di `/indeks` | Label "Data awal" dengan satu batang terisi                           |
| Lihat kelompok dengan 10 sampai 24 laporan            | Label "Data cukup" dengan dua batang terisi                           |
| Lihat kelompok dengan 25 laporan atau lebih           | Label "Data kuat" dengan tiga batang terisi                           |
| Lihat label di kartu skor gabungan                    | Tingkat data dan jumlah laporan keseluruhan tampil di bawah ringkasan |
| Arahkan kursor ke label, atau gunakan pembaca layar   | Penjelasan rentang laporan muncul (tooltip atau dibacakan)            |
| Buka "Cara menghitung" lalu lihat butir Tingkat data  | Rentang sama dengan label di kartu                                    |
| Buka bagian FAQ di beranda                            | Ada pertanyaan "Bagaimana kalau ada yang mengisi laporan palsu?"      |
| Lihat label di 320px                                  | Label tidak menimpa angka atau lencana pita, dan membungkus rapi      |

## Batas per jaringan per kelompok dan penanda admin

| Aksi                                                                           | Hasil yang diharapkan                                                                   |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Kirim 3 laporan ke kantor, layanan, dan keperluan yang sama dari satu jaringan | Diterima (batas karantina lonjakan tetap berlaku terpisah)                              |
| Kirim laporan ke-4 ke kelompok yang sama dari jaringan yang sama pada hari itu | Ditolak dengan pesan "Dari jaringan ini sudah ada beberapa laporan ... Coba lagi besok" |
| Dari jaringan yang sama kirim laporan ke keperluan atau kantor lain            | Diterima (hitungan per kelompok)                                                        |
| Ada 2 laporan ditahan, buka `/admin`                                           | Item Laporan di navigasi menunjukkan lencana 2 (dibacakan "2 laporan ditahan")          |
| Setujui atau tolak keduanya                                                    | Lencana hilang setelah halaman dimuat ulang otomatis                                    |
| Lihat navigasi admin di 320px                                                  | Lencana tidak menimpa tulisan Laporan di bilah tab                                      |
| Hentikan koneksi basis data lalu buka `/admin`                                 | Panel tetap terbuka tanpa lencana, tidak ada halaman galat                              |

## Panel admin dan pembatas laju

| Aksi                                                                  | Hasil yang diharapkan                                                                                                                                                                                              |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Buka `/admin` tanpa masuk                                             | Diarahkan ke `/admin/masuk`                                                                                                                                                                                        |
| Masuk dengan email salah, lalu kata sandi salah                       | Pesan sama: "Email atau kata sandi salah."                                                                                                                                                                         |
| Masuk dengan akun Auth yang tidak ada di `admin_users`                | Ditolak dengan pesan yang sama, tidak ada sesi                                                                                                                                                                     |
| Masuk dengan akun admin                                               | Masuk ke `/admin`, email tampil di header (desktop)                                                                                                                                                                |
| Klik Tolak pada satu laporan                                          | Status jadi Ditolak, tombol jadi Pulihkan, ada baris baru di Riwayat                                                                                                                                               |
| Setelah menolak, buka `/indeks`                                       | Laporan itu tidak lagi dihitung                                                                                                                                                                                    |
| Klik Pulihkan                                                         | Status kembali Disetujui, Riwayat bertambah                                                                                                                                                                        |
| Buka `/admin/kantor`, nonaktifkan satu kantor                         | Kantor itu hilang dari form `/lapor` dan dari `/indeks`, laporan lama tetap ada                                                                                                                                    |
| Saringan Ditolak dan tombol Berikutnya                                | Daftar sesuai saringan, halaman berganti, tombol bisa dipakai keyboard                                                                                                                                             |
| Buka `/indeks` (setelah ada data)                                     | Cincin skor di tiap kartu kantor tergambar dari kosong sampai nilainya, angka di tengah naik bersamaan. Warna cincin sama dengan label (hijau, kuning, merah)                                                      |
| Buka `/indeks` lebar 1280px (perlu data)                              | Urutan: Ringkasan (4 kartu dengan mini grafik), Kejernihan layanan (gauge kiri, grafik blok kanan), Rincian skor (heatmap dan donat), Per kantor, Cara menghitung. Susunan kartu sesuai dengan urutan di atas ini. |
| Perhatikan gauge skor gabungan                                        | Busur tergambar dari kiri sampai nilainya, angka naik bersamaan, warna sesuai kategori                                                                                                                             |
| Arahkan kursor ke kolom di grafik blok                                | Kolom tersorot dan kartu rincian (kantor, layanan, sesuai tarif, di atas tarif, skor) ikut berganti                                                                                                                |
| Tab ke kolom grafik blok dengan keyboard, Enter                       | Kolom bisa difokus, rincian berganti, pembaca layar membacakan "N dari M pelapor membayar sesuai tarif"                                                                                                            |
| Lihat heatmap skor per kantor                                         | Tiap kantor satu baris, sel terisi sebanyak skor dibagi 10, warna sesuai kategori, nama dan skor tetap berupa teks                                                                                                 |
| Lihat donat sebaran kantor                                            | Irisan menggambar bergiliran, rincian Jernih, Agak keruh, Keruh sama dengan jumlah kantor di tiap kategori                                                                                                         |
| Klik "Lihat per kantor" dan "Cara menghitung" di kartu ringkasan      | Halaman menggulir halus ke bagian tujuan, judul tidak tertutup bilah atas                                                                                                                                          |
| Lebar 375px dan 768px di `/indeks`                                    | Kartu ringkasan 1 lalu 2 kolom, kartu gabungan menumpuk, heatmap bisa digeser lokal tanpa geser samping halaman                                                                                                    |
| Buka `/indeks`, lihat panel sebaran                                   | Bilah bersegmen tumbuh dari kiri, legenda memuat jumlah kantor per kategori. Segmen yang berjumlah 0 tidak tampil di bilah                                                                                         |
| Gulir ke kartu kantor di bawah layar                                  | Cincin dan bilah mulai tergambar saat kartu muncul, bukan sebelumnya                                                                                                                                               |
| Hover kartu ringkasan, kartu kantor, dan grafik                       | Tidak ada perubahan border, bayangan, atau posisi. Hanya tautan dan tombol yang berubah warna                                                                                                                      |
| Buka `/admin`                                                         | Panel komposisi menampilkan bilah disetujui dan ditolak. Baris tabel muncul memudar berurutan, hover baris tidak mengubah tampilan                                                                                 |
| Aktifkan "Reduce motion" di OS lalu muat ulang `/indeks` dan `/admin` | Cincin, bilah, dan baris langsung tampil penuh tanpa gerak                                                                                                                                                         |
| Pembaca layar di kartu kantor                                         | Skor dan label terbaca sebagai teks, cincin tidak dibacakan                                                                                                                                                        |
| Lebar 375px di `/indeks` dan `/admin`                                 | Tidak ada geser samping, legenda bilah membungkus rapi                                                                                                                                                             |
| Lebar 375px di `/admin`                                               | Tabel menggulir di dalam kotaknya, halaman tidak bergeser ke samping                                                                                                                                               |
| Klik Keluar lalu tombol Back browser                                  | Tidak bisa melihat data admin, diarahkan ke login                                                                                                                                                                  |
| Kirim 11 laporan dari satu jaringan dalam satu jam                    | Laporan ke-11 ditolak dengan pesan "Terlalu banyak laporan"                                                                                                                                                        |
| Buka `/robots.txt`                                                    | Memuat `Disallow: /admin`                                                                                                                                                                                          |

## Keamanan (setelah semua migrasi diterapkan)

| Aksi                                                                       | Hasil yang diharapkan                                                                   |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Masuk admin dengan email dan kata sandi benar                              | Langsung masuk ke `/admin`, tidak ada langkah kode                                      |
| Buka `/admin` tanpa masuk                                                  | Diarahkan ke `/admin/masuk`, tidak ada data laporan                                     |
| Buka `/admin/mfa`                                                          | Halaman tidak ditemukan (404)                                                           |
| Salah kata sandi 11 kali berturut-turut untuk satu email                   | Percobaan ke-11 menampilkan "Terlalu banyak percobaan masuk"                            |
| Cek cookie sesi di DevTools, Application                                   | HttpOnly, Secure, SameSite Lax, Path `/admin`, kedaluwarsa sekitar satu jam             |
| Buka `/lapor`, DevTools Console                                            | Turnstile tampil, tidak ada galat "Refused to ..." dari CSP                             |
| Lihat header respons halaman publik                                        | Ada `Content-Security-Policy` dan `Strict-Transport-Security` dengan `max-age=31536000` |
| Tutup situs di bingkai (iframe) dari halaman lain                          | Ditolak (`frame-ancestors 'none'`)                                                      |
| Kirim laporan ke kantor yang sudah dinonaktifkan (lewat permintaan manual) | Ditolak, laporan tidak tersimpan                                                        |
| Klik kanan logo footer dan logo di header                                  | Tidak ada menu "Open image in new tab" atau "Save image as"                             |
| Seret (drag) logo footer ke tab baru atau desktop                          | Tidak bisa di-drag                                                                      |
| Seleksi teks di sekitar gambar (Ctrl+A)                                    | Teks terseleksi, gambar tidak                                                           |
| Pembaca layar membaca logo footer dan logo 404                             | Terbaca sebagai gambar dengan nama yang benar. Ikon header tidak dibacakan              |
| Aktifkan "Reduce motion" di OS lalu hover tombol                           | Tidak ada transisi terlihat                                                             |
| Gulir ke bagian Cara kerja dengan DevTools Network (Img)                   | Foto baru diminta mendekati layar, bukan saat halaman dibuka                            |
| Lighthouse mobile dan Web Vitals di halaman beranda                        | LCP sampai 2,5 detik, INP sampai 200 ms, CLS sampai 0,1 (target, catat hasil nyata)     |
| Muat ulang beranda                                                         | Teks hero muncul berurutan dalam sekitar setengah detik, tanpa lompatan tata letak      |
| Gulir ke bagian Masalah, Cara kerja, FAQ                                   | Elemen naik dan memudar masuk sekali, baris Masalah berurutan                           |
| Klik pertanyaan FAQ yang lain                                              | Yang lama menutup, yang baru membuka halus, ikon plus berputar jadi minus               |
| FAQ dengan keyboard (Tab, Enter, Space)                                    | Tombol bisa difokus dan dioperasikan, isi panel tertutup tidak bisa difokus             |
| Aktifkan "Reduce motion" di OS lalu muat ulang                             | Semua elemen langsung tampil tanpa gerak, FAQ tetap bisa dibuka                         |
| Hover dan klik baris pada kartu biaya di hero                              | Tidak ada perubahan tampilan dan tidak berpindah halaman, kursor biasa                  |
| Buka beranda di desktop dan tunggu sekitar 2 detik                         | Lensa turun melewati tiap baris, panah berganti centang biru, lalu mengulang mulus      |
| Perhatikan satu putaran penuh (sekitar 6 detik) berulang beberapa kali     | Tidak ada lompatan atau kedipan saat kembali ke baris pertama                           |
| Tekan Tab berulang kali dari tombol di hero                                | Fokus hanya ke tombol dan menu, tidak masuk ke baris kartu biaya                        |
| Perbesar halaman 200% atau sempitkan jendela sampai kartu menyempit        | Lensa dan centang tetap tepat di baris dan panahnya, tidak bergeser                     |
| Buka beranda di HP lebar 375px                                             | Tidak ada lensa, kartu dan baris tampil seperti biasa tanpa menabrak                    |
| Aktifkan "Reduce motion" di OS lalu muat ulang beranda                     | Kartu hero tanpa lensa dan tanpa sorotan yang diam di satu baris                        |
| DevTools Network saat beranda dimuat                                       | `pemindai-biaya.json` baru diminta setelah halaman selesai dimuat                       |
| Buka `/privasi` dari footer                                                | Halaman terbuka dan isinya sesuai perilaku aplikasi                                     |

## Tampilan aplikasi warga dan dashboard admin

| Aksi                                        | Hasil yang diharapkan                                                                                                                   |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Buka `/layanan`                             | Judul "Mau mengurus apa?", kolom pencarian, kartu layanan. Tidak ada kartu angka ringkasan                                              |
| Ketik "skck" di pencarian                   | Hanya kartu SKCK, teks "Menampilkan 1 dari 6 layanan"                                                                                   |
| Ketik "ktp", "akta", atau "pindah"          | Masing-masing hanya satu kartu: KTP Elektronik, Akta Kelahiran, Surat Keterangan Pindah, dengan biaya "Gratis"                          |
| Buka `/lapor`, pilih layanan Kartu Keluarga | Pilihan kantor memuat tiga Disdukcapil (Kota Malang, Kabupaten Malang, Kota Batu). Pilih SKCK: hanya tiga kantor Polres/Polresta        |
| Ketik "paspor"                              | Pesan "Belum ada layanan yang cocok", tidak ada kartu                                                                                   |
| Klik di mana saja pada kartu                | Masuk ke halaman ketentuan layanan itu                                                                                                  |
| Tab dengan keyboard ke kartu                | Ada garis fokus yang jelas mengelilingi kartu                                                                                           |
| Lihat sidebar warga                         | Hanya Layanan, Laporan pengalaman, Indeks Kejernihan. Tidak ada Beranda, Cara kerja, atau Pertanyaan umum, dan tidak ada daftar layanan |
| Buka `/layanan`, `/lapor`, `/indeks`        | Bilah atas hanya memuat judul bagian dan lencana, tanpa panah kembali                                                                   |
| Buka `/layanan/skck`                        | Ada panah "Kembali ke Layanan", klik membawa ke daftar layanan, bukan ke beranda situs                                                  |
| Klik logo Servilens di sidebar              | Menuju beranda situs, satu-satunya jalan keluar dari aplikasi selain 404                                                                |
| Lebar 375px di `/layanan`                   | Satu kolom kartu, tidak ada geser samping, pencarian mudah diketik                                                                      |
| Lihat `/admin` di desktop                   | Sidebar kiri (Laporan, Kantor, Riwayat), akun dan tombol Keluar di bawah sidebar                                                        |
| Lebar 375px di `/admin`                     | Bilah atas dengan logo dan Keluar, tab Laporan, Kantor, Riwayat di bawahnya                                                             |

## Kerapian visual (HP dan desktop)

| Aksi                                                                               | Hasil yang diharapkan                                                                                             |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Buka `/` di lebar 320, 375, dan 414px, lihat kartu "Biaya resmi menurut peraturan" | Nama layanan di atas, harga di bawahnya, panah di kanan. Tidak ada teks saling menimpa, enam baris sama bentuknya |
| Lebarkan ke 768px dan 1280px                                                       | Nama dan harga sejajar dalam satu baris                                                                           |
| Buka `/layanan/skck` di 320px                                                      | Daftar biaya tidak menabrak. Harga pindah ke bawah bila sempit                                                    |
| Buka `/indeks` di 375px                                                            | Heatmap tanpa geser samping: nama dan skor satu baris, sel di bawahnya. Kartu per kantor tidak terpotong          |
| Buka `/indeks` di 1280px                                                           | Heatmap tiga kolom (nama, sel, skor) seperti sebelumnya                                                           |
| Ketuk kolom isian di `/lapor` dari iPhone                                          | Halaman tidak membesar sendiri                                                                                    |
| Perbesar teks browser ke 200 persen di `/`, `/layanan`, `/lapor`                   | Tidak ada teks menimpa atau terpotong, tidak ada geser samping di tingkat halaman                                 |
| Tab keyboard melalui beranda                                                       | Fokus selalu terlihat, urutan wajar                                                                               |
| Aktifkan kurangi gerak di sistem operasi                                           | Tidak ada animasi masuk                                                                                           |

## Uji produksi (setelah deploy)

| Aksi                                                                                                          | Hasil yang diharapkan                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Buka alamat workers.dev di jendela penyamaran                                                                 | Beranda tampil, font dan logo benar, tidak ada galat di konsol                                                                        |
| Buka `/layanan`, `/layanan/skck`, `/indeks`                                                                   | Semua terbuka. `/indeks` menampilkan keadaan kosong yang jujur                                                                        |
| Buka `/lapor`, selesaikan Turnstile, kirim satu laporan                                                       | Muncul konfirmasi, laporan terlihat di `/admin`                                                                                       |
| Kirim laporan lagi tanpa menyelesaikan Turnstile                                                              | Ditolak dengan pesan verifikasi                                                                                                       |
| Buka `/admin` tanpa masuk                                                                                     | Diarahkan ke `/admin/masuk`                                                                                                           |
| Masuk admin, Tolak lalu Pulihkan                                                                              | Status berubah, `/admin/riwayat` bertambah                                                                                            |
| Buka `/robots.txt` dan `/sitemap.xml`                                                                         | Ada, memuat alamat produksi (bukan localhost)                                                                                         |
| Lihat header respons (DevTools, Network)                                                                      | Ada `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy`. `/admin` ber-`Cache-Control: no-store` |
| Buka dari HP lebar 375px                                                                                      | Tidak ada geser samping, tombol mudah ditekan                                                                                         |
| Bila data contoh terpasang, buka `/indeks` dan `/indeks/<slug>` (juga di 375px)                               | Catatan "Data contoh" tampil di bawah judul, terbaca, tanpa geser samping                                                             |
| Hapus laporan percobaan lewat panel admin (Tolak), jangan hapus data contoh                                   | Angka di `/indeks` sama dengan angka di video demo, data contoh tetap berlabel                                                        |
| Setelah lomba: `scripts/demo-data-cleanup.sql`, lalu `enabled: false` di `src/config/demo-data.ts` dan deploy | Catatan hilang, `/indeks` hanya memuat laporan asli                                                                                   |
