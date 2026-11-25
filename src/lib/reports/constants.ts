// Indeks dan statistik publik hanya tampil bila jumlah laporan yang disetujui
// mencapai batas ini. Nilainya harus sama dengan `having count(*) >= N` pada
// view office_service_stats di migrasi (dijaga oleh tes).
export const MIN_REPORTS_FOR_STATS = 5;

export const MAX_PAID_IDR = 10_000_000;
export const MAX_DURATION_MINUTES = 525_600;
export const MAX_REPORT_AGE_DAYS = 365;
