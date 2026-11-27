// Indeks dan statistik publik hanya tampil bila jumlah laporan yang disetujui
// mencapai batas ini. Nilainya harus sama dengan `having count(*) >= N` pada
// view office_service_stats di migrasi (dijaga oleh tes).
export const MIN_REPORTS_FOR_STATS = 5;

export const MAX_PAID_IDR = 10_000_000;
export const MAX_DURATION_MINUTES = 525_600;
export const MAX_REPORT_AGE_DAYS = 365;

// Pemeriksaan kewajaran angka (langkah karantina). Laporan yang melewati salah
// satu batas tidak ditolak, tetapi ditahan sampai admin memeriksanya. Angka
// ini sengaja longgar supaya laporan yang jujur jarang tertahan. Batasnya tidak
// ditampilkan ke pengguna agar tidak bisa diakali.
export const PAID_HIGH_MULTIPLIER = 4;
export const PAID_HIGH_MARGIN_IDR = 300_000;
export const DURATION_LONG_MINUTES = 43_200;

// Karantina lonjakan. Untuk satu kelompok (kantor, layanan, dan keperluan yang
// sama), laporan berikutnya ditahan bila dalam 1 jam terakhir sudah ada
// BURST_HOUR_MAX laporan, atau dalam 24 jam terakhir sudah ada BURST_DAY_MAX
// laporan (yang ditolak admin tidak dihitung). Angka ini dikirim ke fungsi
// submit_report, jadi tidak ada salinan angka di SQL.
export const BURST_HOUR_MAX = 3;
export const BURST_DAY_MAX = 8;
