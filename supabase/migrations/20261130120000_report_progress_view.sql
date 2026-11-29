-- Progres menuju indeks: hitungan laporan disetujui per kelompok (kantor,
-- layanan, keperluan, tarif resmi) tanpa batas minimum. Server memakainya
-- untuk menentukan tahap kasar ("baru mulai" atau "hampir cukup") pada bagian
-- "Menuju indeks" di /indeks. Angka pastinya tidak ditampilkan ke pengunjung.
--
-- Kelompok dan saringan sama persis dengan view office_service_stats, jadi
-- jumlahnya selalu cocok dengan indeks. Batas minimum sengaja TIDAK ditulis di
-- sini: server yang menyaring kelompok di bawah MIN_REPORTS_FOR_STATS, sehingga
-- angkanya hanya ada di satu tempat (constants.ts). View ini hanya memuat
-- jumlah, tanpa biaya, durasi, atau tanggal laporan, dan hanya bisa dibaca
-- service_role.
--
-- Pemulihan bila perlu dibatalkan: drop view public.office_service_report_counts;

create view public.office_service_report_counts
with (security_invoker = true) as
select
  r.office_id,
  r.service_slug,
  r.fee_variant,
  r.official_fee_idr,
  count(*)::integer as report_count
from public.reports r
where r.status = 'approved' and r.official_fee_idr is not null
group by r.office_id, r.service_slug, r.fee_variant, r.official_fee_idr;

-- View baru mendapat hak bawaan Supabase, jadi dicabut lagi.
revoke all on table public.office_service_report_counts from anon, authenticated;
grant select on table public.office_service_report_counts to service_role;
