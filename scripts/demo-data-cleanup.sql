-- Menghapus HANYA data uji dari scripts/demo-data.sql (submission_key berawalan
-- 00000000-0000-4000-8000-). Laporan asli dari form tidak tersentuh karena
-- kuncinya acak. Jalankan di Supabase SQL Editor setelah selesai mengecek.

delete from public.reports
where submission_key::text like '00000000-0000-4000-8000-%';

-- Pemeriksaan: harus 0.
select count(*) as sisa_data_uji
from public.reports
where submission_key::text like '00000000-0000-4000-8000-%';
