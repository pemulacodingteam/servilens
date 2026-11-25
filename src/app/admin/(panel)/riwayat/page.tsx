import type { Metadata } from "next";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";
import {
  AUDIT_ACTION_LABEL,
  formatDateTimeJakarta,
  shortId,
} from "@/lib/admin/format";
import { fetchAuditLog, type AdminAuditRow } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Riwayat" };

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  await requireAdmin();

  let rows: AdminAuditRow[] | null = null;
  try {
    rows = await fetchAuditLog(createAdminClient());
  } catch (error) {
    console.error("admin.audit_failed", { message: String(error) });
  }

  return (
    <>
      <PageIntro
        eyebrow="Riwayat"
        title="Catatan tindakan admin"
        description="100 tindakan terbaru. Catatan hanya bisa bertambah dari aplikasi, tidak ada tombol untuk mengubah atau menghapusnya."
      />

      {rows === null ? (
        <Panel id="gagal-memuat" title="Data belum bisa dimuat">
          <p className="text-body-sm leading-[1.6] text-app-muted">
            Muat ulang halaman beberapa saat lagi.
          </p>
        </Panel>
      ) : (
        <Panel id="daftar-riwayat" title="Tindakan terbaru">
          {rows.length === 0 ? (
            <p className="text-body-sm leading-[1.6] text-app-muted">
              Belum ada tindakan yang tercatat.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-body-sm">
                <caption className="sr-only">
                  Tindakan admin, terbaru di atas
                </caption>
                <thead>
                  <tr className="border-b border-app-border text-xs text-app-muted">
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Waktu
                    </th>
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Tindakan
                    </th>
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Target
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Admin
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-app-border-subtle last:border-b-0"
                    >
                      <td className="py-2.5 pr-3 text-xs text-app-text-2">
                        {formatDateTimeJakarta(row.created_at)}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-app-text">
                        {AUDIT_ACTION_LABEL[row.action]}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs text-app-text-2">
                        {shortId(row.target_id)}
                      </td>
                      <td className="py-2.5 font-mono text-xs text-app-text-2">
                        {row.admin_id ? shortId(row.admin_id) : "akun dihapus"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </>
  );
}
