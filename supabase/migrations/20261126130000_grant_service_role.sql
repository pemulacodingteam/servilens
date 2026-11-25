-- Proyek Supabase dibuat dengan opsi "Grant API access to new tables
-- automatically" mati, jadi service_role tidak otomatis boleh membaca dan
-- menulis. Hak diberikan di sini, hanya ke service_role. Peran anon dan
-- authenticated tetap tanpa hak apa pun.

grant select, insert, update, delete on table
  public.services,
  public.offices,
  public.office_services,
  public.reports,
  public.admin_users,
  public.admin_audit_log,
  public.report_rate_limits
to service_role;

grant select on table public.office_service_stats to service_role;

-- Tabel berikutnya yang dibuat lewat migrasi ikut mendapat hak ini.
alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to service_role;
