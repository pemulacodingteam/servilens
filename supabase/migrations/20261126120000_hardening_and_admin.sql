-- Pengerasan keamanan dan dasar panel admin.
--
-- Model akses tetap sama: semua baca dan tulis lewat server dengan kunci
-- rahasia (service_role). Peran anon dan authenticated tidak diberi hak apa
-- pun. Migrasi ini menutup celah hak bawaan untuk objek baru, menambah
-- pembatas laju, tabel admin, log audit, dan fungsi moderasi.

-- 1. Objek baru tidak lagi otomatis terbuka untuk anon dan authenticated.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

-- 2. Tanggal pengalaman dijaga juga di basis data (cadangan validasi server).
-- Memakai pemicu karena batas tanggal bergantung pada waktu saat ini.
create function public.reports_validate_experienced_on()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if new.experienced_on > v_today
     or new.experienced_on < v_today - 365 then
    raise exception 'experienced_on di luar 365 hari terakhir'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger reports_validate_experienced_on
  before insert on public.reports
  for each row execute function public.reports_validate_experienced_on();

-- 3. Pembatas laju pengiriman laporan. Yang disimpan hanya hash IP bergaram,
-- bukan IP asli, dan barisnya dihapus setelah dua hari.
create table public.report_rate_limits (
  ip_hash text not null check (char_length(ip_hash) = 64),
  window_start timestamptz not null,
  hits integer not null default 0 check (hits >= 0),
  primary key (ip_hash, window_start)
);

create index report_rate_limits_window_idx
  on public.report_rate_limits (window_start);

create function public.consume_report_quota(
  p_ip_hash text,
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

  delete from public.report_rate_limits
  where window_start < now() - interval '2 days';

  insert into public.report_rate_limits as r (ip_hash, window_start, hits)
  values (p_ip_hash, v_window, 1)
  on conflict (ip_hash, window_start)
  do update set hits = r.hits + 1
  returning hits into v_hits;

  return v_hits <= p_limit;
end;
$$;

-- 4. Admin. Akun dibuat di Supabase Auth, lalu didaftarkan di sini lewat SQL.
-- Tidak ada pendaftaran mandiri.
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 5. Log audit. Riwayat tetap ada walau akun admin dihapus.
create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  admin_id uuid references auth.users (id) on delete set null,
  action text not null
    check (action in (
      'report.reject', 'report.restore',
      'office.activate', 'office.deactivate'
    )),
  target_id uuid not null,
  created_at timestamptz not null default now()
);

create index admin_audit_log_created_at_idx
  on public.admin_audit_log (created_at desc);

-- 6. Moderasi dan pengaturan kantor berjalan atomik bersama log audit.
create function public.moderate_report(
  p_report_id uuid,
  p_status text,
  p_admin_id uuid
)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if p_status not in ('approved', 'rejected') then
    raise exception 'status tidak valid' using errcode = '22023';
  end if;

  update public.reports
  set status = p_status
  where id = p_report_id and status <> p_status;
  if not found then
    return false;
  end if;

  insert into public.admin_audit_log (admin_id, action, target_id)
  values (
    p_admin_id,
    case when p_status = 'rejected' then 'report.reject' else 'report.restore' end,
    p_report_id
  );
  return true;
end;
$$;

create function public.set_office_active(
  p_office_id uuid,
  p_active boolean,
  p_admin_id uuid
)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  update public.offices
  set is_active = p_active
  where id = p_office_id and is_active <> p_active;
  if not found then
    return false;
  end if;

  insert into public.admin_audit_log (admin_id, action, target_id)
  values (
    p_admin_id,
    case when p_active then 'office.activate' else 'office.deactivate' end,
    p_office_id
  );
  return true;
end;
$$;

alter table public.report_rate_limits enable row level security;
alter table public.admin_users enable row level security;
alter table public.admin_audit_log enable row level security;

revoke all on table
  public.report_rate_limits,
  public.admin_users,
  public.admin_audit_log
from anon, authenticated;

-- Fungsi hanya boleh dipanggil server dengan kunci rahasia.
revoke all on function public.consume_report_quota(text, integer, integer)
  from public, anon, authenticated;
revoke all on function public.moderate_report(uuid, text, uuid)
  from public, anon, authenticated;
revoke all on function public.set_office_active(uuid, boolean, uuid)
  from public, anon, authenticated;
revoke all on function public.reports_validate_experienced_on()
  from public, anon, authenticated;

grant execute on function public.consume_report_quota(text, integer, integer)
  to service_role;
grant execute on function public.moderate_report(uuid, text, uuid)
  to service_role;
grant execute on function public.set_office_active(uuid, boolean, uuid)
  to service_role;
