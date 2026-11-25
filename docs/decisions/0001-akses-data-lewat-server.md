# 0001: Akses data hanya lewat server

Status: Accepted (diusulkan AI, belum ditinjau pihak lain).

Konteks: form publik tanpa akun, data laporan sensitif terhadap manipulasi.

Keputusan: ketentuan layanan tetap di kode (`src/content/services.ts`, bersumber
dan bertanggal). Basis data menyimpan kantor, laporan, dan registri layanan.
Browser tidak pernah berbicara langsung ke tabel. Server memakai kunci rahasia.

Konsekuensi: otorisasi sepenuhnya di kode server dan harus diuji. Menambah
layanan berarti mengubah konten dan migrasi sekaligus (dijaga tes).
