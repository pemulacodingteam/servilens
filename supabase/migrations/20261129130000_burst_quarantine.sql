-- Karantina lonjakan: laporan ditahan bila satu kelompok (kantor, layanan,
-- keperluan) menerima terlalu banyak laporan dalam waktu singkat. Ini menutup
-- serangan terkoordinasi, ancaman utama bagi indeks anonim. Laporan yang
-- ditolak admin tidak dihitung, jadi menolak banjir laporan palsu membuka
-- kembali tempat bagi laporan yang jujur.
--
-- Batas dikirim server sebagai argumen (konstanta BURST_HOUR_MAX dan
-- BURST_DAY_MAX di src/lib/reports/constants.ts), tidak ditulis di SQL.
--
-- Pemulihan bila perlu dibatalkan: buat ulang fungsi versi 20261129120000 dan
-- hapus fungsi ini (drop function public.submit_report(uuid, text, text,
-- integer, integer, integer, date, uuid, text[], integer, integer)).

drop function public.submit_report(
  uuid, text, text, integer, integer, integer, date, uuid, text[]
);

create function public.submit_report(
  p_office_id uuid,
  p_service_slug text,
  p_fee_variant text,
  p_paid_amount_idr integer,
  p_official_fee_idr integer,
  p_duration_minutes integer,
  p_experienced_on date,
  p_submission_key uuid,
  p_flags text[],
  p_hour_max integer,
  p_day_max integer
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_flags text[] := coalesce(p_flags, '{}');
  v_status text;
  v_id uuid;
  v_hour integer;
  v_day integer;
begin
  if p_hour_max < 1 or p_day_max < 1 then
    raise exception 'batas lonjakan tidak valid' using errcode = '22023';
  end if;

  -- Satu pengiriman per kelompok pada satu waktu, supaya dua kiriman bersamaan
  -- tidak sama-sama lolos dari hitungan yang sama.
  perform pg_advisory_xact_lock(
    hashtextextended(
      p_office_id::text || '|' || p_service_slug || '|' || p_fee_variant, 0
    )
  );

  select
    (count(*) filter (where created_at > now() - interval '1 hour'))::integer,
    count(*)::integer
  into v_hour, v_day
  from public.reports
  where office_id = p_office_id
    and service_slug = p_service_slug
    and fee_variant = p_fee_variant
    and status <> 'rejected'
    and created_at > now() - interval '24 hours';

  if (v_hour >= p_hour_max or v_day >= p_day_max)
     and not ('burst' = any (v_flags)) then
    v_flags := array_append(v_flags, 'burst');
  end if;

  v_status := case when cardinality(v_flags) > 0 then 'pending' else 'approved' end;

  insert into public.reports (
    office_id, service_slug, fee_variant, paid_amount_idr, official_fee_idr,
    duration_minutes, experienced_on, submission_key, status, flag_reasons
  )
  values (
    p_office_id, p_service_slug, p_fee_variant, p_paid_amount_idr,
    p_official_fee_idr, p_duration_minutes, p_experienced_on,
    p_submission_key, v_status, v_flags
  )
  on conflict (submission_key) do nothing
  returning id into v_id;

  if v_id is null then
    return 'duplicate';
  end if;
  return v_status;
end;
$$;

revoke all on function public.submit_report(
  uuid, text, text, integer, integer, integer, date, uuid, text[],
  integer, integer
) from public, anon, authenticated;

grant execute on function public.submit_report(
  uuid, text, text, integer, integer, integer, date, uuid, text[],
  integer, integer
)
  to service_role;
