# Foto bagian "Cara kerja"

Taruh 3 foto di folder ini dengan nama persis berikut. Format WebP (atau AVIF), rasio sekitar 1.15:1, lebar 1200 px, ukuran maksimal 120 KB per file (kompres dulu, misalnya lewat squoosh.app).

| File | Cari di unsplash.com | Untuk langkah |
|---|---|---|
| langkah-1.webp | "government office counter", "documents desk" | Ketentuan resmi |
| langkah-2.webp | "person using smartphone", "filling form" | Pengalaman warga |
| langkah-3.webp | "data chart notebook", "city hall building" | Indeks Kejernihan |

Catatan:
- Foto diberi tint biru lewat CSS, jadi pilih foto terang dengan subjek jelas.
- Hindari wajah yang bisa dikenali sebagai tokoh atau pejabat nyata. Jangan memakai foto yang menyiratkan kantor tertentu.
- Atribusi tidak wajib menurut lisensi Unsplash, tetapi sebaiknya dicantumkan di halaman kredit bila ada.
- Jika file belum ada, halaman tetap tampil (kanvas biru polos).
- Foto dipasang lewat komponen `LazyProtectedImage` (background-image, dimuat saat mendekati layar). Ini hanya mengurangi kemudahan mengambil gambar, bukan melarang. Jangan taruh gambar privat di folder `public/`.
