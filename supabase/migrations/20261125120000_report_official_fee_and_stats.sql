-- Menyimpan tarif resmi saat laporan dikirim, supaya perbandingan tetap
-- benar walau tarif berubah di kemudian hari. Kolom boleh kosong agar
-- migrasi aman bila sudah ada baris; laporan tanpa nilai ini tidak dihitung.
alter table public.reports
  add column official_fee_idr integer
    check (official_fee_idr between 0 and 10000000);

drop view public.office_service_stats;

-- Batas 5 harus sama dengan MIN_REPORTS_FOR_STATS di kode.
create view public.office_service_stats
with (security_invoker = true) as
select
  r.office_id,
  r.service_slug,
  r.fee_variant,
  r.official_fee_idr,
  count(*)::integer as report_count,
  (count(*) filter (where r.paid_amount_idr > r.official_fee_idr))::integer
    as over_official_count,
  (percentile_cont(0.5) within group (order by r.paid_amount_idr))::integer
    as median_paid_idr,
  (percentile_cont(0.5) within group (order by r.duration_minutes))::integer
    as median_duration_minutes,
  max(r.created_at) as last_report_at
from public.reports r
where r.status = 'approved' and r.official_fee_idr is not null
group by r.office_id, r.service_slug, r.fee_variant, r.official_fee_idr
having count(*) >= 5;

-- View baru mendapat hak bawaan Supabase, jadi dicabut lagi.
revoke all on table public.office_service_stats from anon, authenticated;
