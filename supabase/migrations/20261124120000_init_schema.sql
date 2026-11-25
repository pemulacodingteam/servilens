-- Servilens: skema awal.
--
-- Model akses: semua baca dan tulis lewat server memakai kunci rahasia
-- (service_role). Peran anon dan authenticated tidak diberi hak apa pun pada
-- tabel ini, dan RLS diaktifkan sebagai lapisan cadangan. Otorisasi ada di
-- kode server (lihat docs/SECURITY.md).

create table public.services (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120)
);

create table public.offices (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 160),
  city text not null check (char_length(city) between 1 and 80),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Satu kantor boleh melayani beberapa layanan. Laporan hanya sah untuk
-- pasangan kantor dan layanan yang terdaftar di sini.
create table public.office_services (
  office_id uuid not null references public.offices (id) on delete restrict,
  service_slug text not null references public.services (slug)
    on update cascade on delete restrict,
  primary key (office_id, service_slug)
);

-- Tanpa teks bebas dan tanpa data pelapor, sehingga tidak ada nama petugas
-- atau identitas yang bisa tersimpan.
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  office_id uuid not null,
  service_slug text not null,
  fee_variant text not null check (char_length(fee_variant) between 1 and 60),
  paid_amount_idr integer not null
    check (paid_amount_idr between 0 and 10000000),
  duration_minutes integer not null
    check (duration_minutes between 1 and 525600),
  experienced_on date not null,
  status text not null default 'approved'
    check (status in ('approved', 'rejected')),
  -- Kunci per pengiriman form, mencegah laporan ganda dari klik dua kali.
  submission_key uuid not null unique,
  created_at timestamptz not null default now(),
  foreign key (office_id, service_slug)
    references public.office_services (office_id, service_slug)
    on delete restrict
);

create index reports_stats_idx
  on public.reports (office_id, service_slug, fee_variant)
  where status = 'approved';

create index reports_created_at_idx on public.reports (created_at desc);

-- Agregat untuk halaman publik. Hanya kelompok dengan laporan yang cukup
-- yang muncul, supaya satu laporan tidak bisa menilai sebuah kantor.
-- Batas 5 harus sama dengan MIN_REPORTS_FOR_STATS di kode.
create view public.office_service_stats
with (security_invoker = true) as
select
  r.office_id,
  r.service_slug,
  r.fee_variant,
  count(*)::integer as report_count,
  (percentile_cont(0.5) within group (order by r.paid_amount_idr))::integer
    as median_paid_idr,
  (percentile_cont(0.5) within group (order by r.duration_minutes))::integer
    as median_duration_minutes,
  max(r.created_at) as last_report_at
from public.reports r
where r.status = 'approved'
group by r.office_id, r.service_slug, r.fee_variant
having count(*) >= 5;

alter table public.services enable row level security;
alter table public.offices enable row level security;
alter table public.office_services enable row level security;
alter table public.reports enable row level security;

revoke all on table
  public.services,
  public.offices,
  public.office_services,
  public.reports,
  public.office_service_stats
from anon, authenticated;

-- Data rujukan. Slug layanan harus sama dengan src/content/services.ts.
insert into public.services (slug, name) values
  ('perpanjangan-sim', 'Perpanjangan SIM'),
  ('kartu-keluarga', 'Kartu Keluarga'),
  ('skck', 'SKCK');

-- Kantor yang dicakup (Kota Malang). Periksa nama dan tambahkan kantor lain
-- dengan insert serupa. Ini bukan data laporan.
insert into public.offices (slug, name, city) values
  ('satlantas-polresta-malang-kota',
   'Satlantas Polresta Malang Kota (layanan SIM)', 'Kota Malang'),
  ('disdukcapil-kota-malang',
   'Dinas Kependudukan dan Pencatatan Sipil Kota Malang', 'Kota Malang'),
  ('polresta-malang-kota',
   'Polresta Malang Kota (layanan SKCK)', 'Kota Malang');

insert into public.office_services (office_id, service_slug)
select o.id, m.service_slug
from (
  values
    ('satlantas-polresta-malang-kota', 'perpanjangan-sim'),
    ('disdukcapil-kota-malang', 'kartu-keluarga'),
    ('polresta-malang-kota', 'skck')
) as m (office_slug, service_slug)
join public.offices o on o.slug = m.office_slug;
