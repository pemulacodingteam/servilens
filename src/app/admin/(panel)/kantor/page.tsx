import type { Metadata } from "next";
import { setOfficeActiveAction } from "@/app/admin/(panel)/actions";
import { ActionButton } from "@/components/admin/action-button";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import { fetchOfficeRows, type AdminOfficeRow } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/session";
import { getServiceBySlug } from "@/lib/services/queries";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Kantor" };

export const dynamic = "force-dynamic";

export default async function AdminOfficesPage() {
  await requireAdmin();

  let offices: AdminOfficeRow[] | null = null;
  try {
    offices = await fetchOfficeRows(createAdminClient());
  } catch (error) {
    console.error("admin.offices_failed", { message: String(error) });
  }

  return (
    <>
      <PageIntro
        eyebrow="Kantor"
        title="Kelola kantor"
        description="Kantor yang dinonaktifkan hilang dari form laporan dan dari Indeks Kejernihan. Laporan lama tetap tersimpan. Menambah kantor baru dilakukan lewat SQL, lihat docs/OPERATIONS.md."
      />

      {offices === null ? (
        <Panel id="gagal-memuat" title="Data belum bisa dimuat">
          <p className="text-body-sm leading-[1.6] text-app-muted">
            Muat ulang halaman beberapa saat lagi.
          </p>
        </Panel>
      ) : (
        <Panel id="daftar-kantor" title={`Daftar kantor (${offices.length})`}>
          <ul className="flex flex-col">
            {offices.map((office) => (
              <li
                key={office.id}
                className="flex flex-wrap items-start justify-between gap-3 border-b border-app-border-subtle py-3 first:pt-0 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-body-sm font-medium text-app-text">
                    {office.name}
                  </p>
                  <p className="mt-0.5 text-xs text-app-muted">
                    {office.city}. Layanan:{" "}
                    {office.office_services
                      .map(
                        (item) =>
                          getServiceBySlug(item.service_slug)?.name ??
                          item.service_slug,
                      )
                      .join(", ") || "belum ada"}
                  </p>
                  <p
                    className={`mt-1.5 inline-block rounded-full px-2 py-px text-xs font-semibold ${
                      office.is_active
                        ? "bg-app-success-bg text-app-success-text"
                        : "bg-app-input text-app-text-2"
                    }`}
                  >
                    {office.is_active ? "Aktif" : "Nonaktif"}
                  </p>
                </div>
                <ActionButton
                  action={setOfficeActiveAction}
                  fields={{
                    officeId: office.id,
                    active: office.is_active ? "false" : "true",
                  }}
                  label={office.is_active ? "Nonaktifkan" : "Aktifkan"}
                  pendingLabel="Menyimpan..."
                  describe={office.name}
                  tone={office.is_active ? "danger" : "neutral"}
                />
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
