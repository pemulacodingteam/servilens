type DemoDataNotice = {
  enabled: boolean;
  label: string;
  body: string;
};

// Catatan untuk penjurian lomba: angka di halaman indeks memuat data contoh
// dari scripts/demo-data.sql, jadi harus diberi label supaya tidak terbaca
// sebagai laporan warga. Setelah lomba selesai, jalankan
// scripts/demo-data-cleanup.sql lalu ubah enabled menjadi false.
export const DEMO_DATA_NOTICE: DemoDataNotice = {
  enabled: true,
  label: "Data contoh",
  body:
    "Angka di halaman ini memuat data contoh untuk peragaan lomba Techcomfest 2027, bukan laporan warga sebenarnya. Skor dan biaya yang tampil belum menggambarkan kondisi kantor yang sesungguhnya.",
};
