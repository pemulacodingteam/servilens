export const FAQ_ITEMS = [
  {
    question: "Apakah ini situs resmi pemerintah?",
    answer:
      "Bukan. Servilens adalah karya mahasiswa dan tidak mewakili instansi mana pun. Setiap ketentuan resmi akan disertai sumber peraturan dan tanggalnya supaya bisa dicek sendiri.",
  },
  {
    question: "Apakah data yang tampil di situs ini nyata?",
    answer:
      "Ya. Ketentuan resmi diringkas dari peraturan dan standar pelayanan, lengkap dengan sumber dan tanggal tinjau. Angka laporan hanya berasal dari warga yang mengisi form, tidak ada angka rekaan. Indeks baru tampil setelah laporannya cukup.",
  },
  {
    question: "Bagaimana Indeks Kejernihan dihitung?",
    answer:
      "Skor adalah persen pelapor yang membayar sesuai tarif resmi atau lebih murah. Tiap kombinasi kantor, layanan, dan keperluan dihitung sendiri. Lama proses hanya ditampilkan sebagai angka yang umum terjadi dan belum ikut dinilai.",
  },
  {
    question: "Apakah saya perlu akun untuk melapor?",
    answer:
      "Tidak. Laporan dikirim tanpa akun dan tanpa data pribadi pelapor. Form dilindungi pemeriksaan \"bukan robot\" agar tidak dibanjiri laporan palsu.",
  },
  {
    question: "Bagaimana kalau ada yang mengisi laporan palsu?",
    answer:
      "Laporan anonim tidak bisa dijamin benar satu per satu, jadi Servilens mengukur pola, bukan satu laporan. Angka baru tampil setelah minimal 5 laporan, memakai nilai tengah, dan laporan dengan angka tidak wajar atau yang masuk bersamaan dalam jumlah banyak ditahan untuk diperiksa pengelola. Setiap angka juga diberi tingkat data (awal, cukup, kuat) dan disebut sebagai pengalaman warga, bukan hasil pemeriksaan.",
  },
  {
    question: "Apakah nama petugas ditampilkan?",
    answer:
      "Tidak pernah. Indeks hanya dihitung per kantor dan per layanan, dan baru ditampilkan setelah jumlah laporannya cukup untuk menghindari penilaian dari satu laporan saja.",
  },
] as const;
