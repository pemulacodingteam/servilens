-- Karantina laporan: status baru 'pending' (ditahan) dan alasan penahanan.
--
-- Laporan dengan angka tidak wajar tidak ditolak, tetapi ditahan sampai admin
-- memeriksanya. View office_service_stats sudah hanya menghitung status
-- 'approved', jadi laporan yang ditahan otomatis tidak masuk indeks. Perubahan
-- ini hanya menambah (kolom, nilai status, fungsi), tidak menghapus data.
--
-- Pemulihan bila perlu dibatalkan (jalankan manual, urut):
--   update public.reports set status = 'approved' where status = 'pending';
--   drop function public.submit_report(uuid, text, text, integer, integer,
--     integer, date, uuid, text[]);
--   alter table public.reports drop constraint reports_flag_reasons_check;
--   alter table public.reports drop column flag_reasons;
--   alter table public.reports drop constraint reports_status_check;
--   alter table public.reports add constraint reports_status_check
--     check (status in ('approved', 'rejected'));
--   drop index public.reports_pending_idx;

alter table public.reports drop constraint reports_status_check;
alter table public.reports
  add constraint reports_status_check
  check (status in ('approved', 'rejected', 'pending'));

-- Daftar alasan harus sama dengan FLAG_REASONS di src/lib/reports/plausibility.ts.
alter table public.reports
  add column flag_reasons text[] not null default '{}';
alter table public.reports
  add constraint reports_flag_reasons_check
  check (flag_reasons <@ array['paid_high', 'duration_long', 'burst']::text[]);

create index reports_pending_idx
  on public.reports (created_at desc)
  where status = 'pending';

-- Pengiriman laporan lewat satu fungsi supaya penentuan status dan penyimpanan
-- atomik. Hasil: 'approved', 'pending', atau 'duplicate' (kunci pengiriman
-- sudah pernah dipakai, tidak ada baris baru).
create function public.submit_report(
  p_office_id uuid,
  p_service_slug text,
  p_fee_variant text,
  p_paid_amount_idr integer,
  p_official_fee_idr integer,
  p_duration_minutes integer,
  p_experienced_on date,
  p_submission_key uuid,
  p_flags text[]
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_flags text[] := coalesce(p_flags, '{}');
  v_status text;
  v_id uuid;
begin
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
  uuid, text, text, integer, integer, integer, date, uuid, text[]
) from public, anon, authenticated;

grant execute on function public.submit_report(
  uuid, text, text, integer, integer, integer, date, uuid, text[]
)
  to service_role;
