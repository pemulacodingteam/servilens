-- Pembatas laju serbaguna untuk masuk admin dan verifikasi MFA, serta penjaga
-- status kantor pada laporan.
--
-- Model akses tetap: hanya service_role yang boleh memanggil fungsi dan
-- membaca tabel. Kunci yang disimpan selalu hash bergaram (bukan IP atau email
-- asli) dan barisnya dihapus setelah dua hari.

create table public.rate_limit_hits (
  bucket text not null check (bucket ~ '^[a-z0-9:_-]{1,40}$'),
  key_hash text not null check (char_length(key_hash) = 64),
  window_start timestamptz not null,
  hits integer not null default 0 check (hits >= 0),
  primary key (bucket, key_hash, window_start)
);

create index rate_limit_hits_window_idx
  on public.rate_limit_hits (window_start);

create function public.consume_rate_limit(
  p_bucket text,
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_window timestamptz;
  v_hits integer;
begin
  if p_limit < 1 or p_window_seconds < 1 then
    raise exception 'batas atau jendela tidak valid' using errcode = '22023';
  end if;

  v_window := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );

  delete from public.rate_limit_hits
  where window_start < now() - interval '2 days';

  insert into public.rate_limit_hits as r (bucket, key_hash, window_start, hits)
  values (p_bucket, p_key_hash, v_window, 1)
  on conflict (bucket, key_hash, window_start)
  do update set hits = r.hits + 1
  returning hits into v_hits;

  return v_hits <= p_limit;
end;
$$;

-- Laporan hanya boleh masuk untuk kantor yang aktif. Server sudah membatasi
-- daftar pilihan, ini cadangan bila permintaan dibuat tanpa lewat form.
create function public.reports_require_active_office()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.offices
    where id = new.office_id and is_active
  ) then
    raise exception 'kantor tidak aktif' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger reports_require_active_office
  before insert on public.reports
  for each row execute function public.reports_require_active_office();

alter table public.rate_limit_hits enable row level security;

revoke all on table public.rate_limit_hits from anon, authenticated;

revoke all on function public.consume_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
revoke all on function public.reports_require_active_office()
  from public, anon, authenticated;

grant execute on function public.consume_rate_limit(text, text, integer, integer)
  to service_role;

grant select, insert, update, delete on table public.rate_limit_hits
  to service_role;
