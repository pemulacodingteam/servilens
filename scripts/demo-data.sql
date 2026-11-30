-- DATA UJI untuk melihat grafik /indeks. Jalankan di Supabase SQL Editor.
--
-- Menambah laporan palsu berstatus approved untuk tiga kantor bawaan, dengan
-- tarif resmi sama seperti src/content/services.ts. Setiap laporan memakai
-- submission_key berawalan 00000000-0000-4000-8000-, itu penanda untuk
-- scripts/demo-data-cleanup.sql. Aman dijalankan ulang (on conflict do nothing).
--
-- Hasil yang diharapkan di /indeks:
--   Disdukcapil Kota Malang          100  Jernih      (KK, 10 laporan)
--   Polresta Malang Kota (SKCK)       70  Agak keruh  (SKCK, 10 laporan)
--   Satlantas Polresta Malang Kota    43  Keruh       (SIM A 8 dan SIM C 6 laporan)
-- Bila Anda sudah punya laporan asli di kelompok yang sama (kantor, layanan,
-- jenis biaya), laporan itu ikut dihitung dan skor bergeser sedikit.
--
-- Selama penjurian lomba, data ini boleh tetap ada asalkan situs menampilkan
-- catatan "Data contoh" (DEMO_DATA_NOTICE di src/config/demo-data.ts). Hapus
-- dengan scripts/demo-data-cleanup.sql setelah lomba, lalu matikan catatannya.

insert into public.reports (
  office_id,
  service_slug,
  fee_variant,
  paid_amount_idr,
  official_fee_idr,
  duration_minutes,
  experienced_on,
  submission_key
)
select
  o.id,
  d.service_slug,
  d.fee_variant,
  case
    when g.n <= d.over_count then d.official_fee_idr + 10000 + g.n * 5000
    else d.official_fee_idr
  end,
  d.official_fee_idr,
  30 + g.n * 12,
  (now() at time zone 'Asia/Jakarta')::date - g.n * 3,
  ('00000000-0000-4000-8000-' || lpad((d.seq * 100 + g.n)::text, 12, '0'))::uuid
from (
  values
    (1, 'polresta-malang-kota',          'skck',             'Penerbitan SKCK', 30000, 10, 3),
    (2, 'disdukcapil-kota-malang',       'kartu-keluarga',   'Penerbitan KK',       0, 10, 0),
    (3, 'satlantas-polresta-malang-kota', 'perpanjangan-sim', 'SIM A',           80000,  8, 5),
    (4, 'satlantas-polresta-malang-kota', 'perpanjangan-sim', 'SIM C',           75000,  6, 3)
) as d (seq, office_slug, service_slug, fee_variant, official_fee_idr, total, over_count)
join public.offices o on o.slug = d.office_slug
cross join lateral generate_series(1, d.total) as g (n)
on conflict (submission_key) do nothing;

-- Pemeriksaan: harus ada empat baris, semuanya report_count 5 atau lebih.
select
  o.name as kantor,
  s.service_slug as layanan,
  s.fee_variant as jenis_biaya,
  s.report_count as laporan,
  s.over_official_count as di_atas_tarif
from public.office_service_stats s
join public.offices o on o.id = s.office_id
order by o.name, s.service_slug, s.fee_variant;
