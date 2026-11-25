-- Memperluas cakupan: tiga layanan Disdukcapil (KTP-el, akta kelahiran, surat
-- pindah) dan enam kantor di Kabupaten Malang dan Kota Batu. Hanya data
-- rujukan, bukan data laporan. Aman dijalankan ulang.
--
-- Slug layanan harus sama dengan src/content/services.ts, dengan urutan yang
-- sama. Nama kantor perlu dicek ulang ke sumber resmi sebelum dipublikasikan.

insert into public.services (slug, name) values
  ('ktp-el', 'KTP Elektronik'),
  ('akta-kelahiran', 'Akta Kelahiran'),
  ('surat-pindah', 'Surat Keterangan Pindah')
on conflict (slug) do nothing;

insert into public.offices (slug, name, city) values
  ('disdukcapil-kabupaten-malang',
   'Dinas Kependudukan dan Pencatatan Sipil Kabupaten Malang',
   'Kabupaten Malang'),
  ('satlantas-polres-malang',
   'Satlantas Polres Malang (layanan SIM)', 'Kabupaten Malang'),
  ('polres-malang',
   'Polres Malang (layanan SKCK)', 'Kabupaten Malang'),
  ('disdukcapil-kota-batu',
   'Dinas Kependudukan dan Pencatatan Sipil Kota Batu', 'Kota Batu'),
  ('satlantas-polres-batu',
   'Satlantas Polres Batu (layanan SIM)', 'Kota Batu'),
  ('polres-batu',
   'Polres Batu (layanan SKCK)', 'Kota Batu')
on conflict (slug) do nothing;

insert into public.office_services (office_id, service_slug)
select o.id, m.service_slug
from (
  values
    ('disdukcapil-kota-malang', 'ktp-el'),
    ('disdukcapil-kota-malang', 'akta-kelahiran'),
    ('disdukcapil-kota-malang', 'surat-pindah'),
    ('disdukcapil-kabupaten-malang', 'kartu-keluarga'),
    ('disdukcapil-kabupaten-malang', 'ktp-el'),
    ('disdukcapil-kabupaten-malang', 'akta-kelahiran'),
    ('disdukcapil-kabupaten-malang', 'surat-pindah'),
    ('disdukcapil-kota-batu', 'kartu-keluarga'),
    ('disdukcapil-kota-batu', 'ktp-el'),
    ('disdukcapil-kota-batu', 'akta-kelahiran'),
    ('disdukcapil-kota-batu', 'surat-pindah'),
    ('satlantas-polres-malang', 'perpanjangan-sim'),
    ('satlantas-polres-batu', 'perpanjangan-sim'),
    ('polres-malang', 'skck'),
    ('polres-batu', 'skck')
) as m (office_slug, service_slug)
join public.offices o on o.slug = m.office_slug
on conflict do nothing;
