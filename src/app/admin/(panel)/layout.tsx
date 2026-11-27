import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { fetchPendingCount } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAdmin();
  // Penanda saja: bila gagal dimuat, panel tetap terbuka tanpa penanda.
  let pendingCount: number | null = null;
  try {
    pendingCount = await fetchPendingCount(createAdminClient());
  } catch (error) {
    console.error("admin.pending_count_failed", { message: String(error) });
  }
  return (
    <AdminShell email={session.email} pendingCount={pendingCount}>
      {children}
    </AdminShell>
  );
}
