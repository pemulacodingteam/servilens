"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { moderateReport, setOfficeActive } from "@/lib/admin/mutations";
import {
  ModerationInputSchema,
  OfficeToggleInputSchema,
  type AdminActionState,
} from "@/lib/admin/schema";
import { getAdminSession, LOGIN_PATH } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const SESSION_ENDED: AdminActionState = {
  status: "error",
  message: "Sesi berakhir. Masuk lagi.",
};
const INVALID_REQUEST: AdminActionState = {
  status: "error",
  message: "Permintaan tidak valid.",
};
const SAVE_FAILED: AdminActionState = {
  status: "error",
  message: "Belum tersimpan. Coba lagi.",
};
const ALREADY_CHANGED: AdminActionState = {
  status: "error",
  message: "Datanya sudah berubah. Muat ulang halaman.",
};

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

// Setiap aksi memeriksa sesi sendiri. Tombol yang tersembunyi atau layout
// yang dilindungi tidak menggantikan pemeriksaan di sini.
export async function moderateReportAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await getAdminSession();
  if (session === null) return SESSION_ENDED;

  const parsed = ModerationInputSchema.safeParse({
    reportId: field(formData, "reportId"),
    status: field(formData, "status"),
  });
  if (!parsed.success) return INVALID_REQUEST;

  try {
    const changed = await moderateReport(
      createAdminClient(),
      parsed.data.reportId,
      parsed.data.status,
      session.userId,
    );
    revalidatePath("/admin", "layout");
    return changed ? { status: "done" } : ALREADY_CHANGED;
  } catch (error) {
    console.error("admin.moderate_failed", { message: String(error) });
    return SAVE_FAILED;
  }
}

export async function setOfficeActiveAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await getAdminSession();
  if (session === null) return SESSION_ENDED;

  const parsed = OfficeToggleInputSchema.safeParse({
    officeId: field(formData, "officeId"),
    active: field(formData, "active"),
  });
  if (!parsed.success) return INVALID_REQUEST;

  try {
    const changed = await setOfficeActive(
      createAdminClient(),
      parsed.data.officeId,
      parsed.data.active,
      session.userId,
    );
    revalidatePath("/admin", "layout");
    return changed ? { status: "done" } : ALREADY_CHANGED;
  } catch (error) {
    console.error("admin.office_failed", { message: String(error) });
    return SAVE_FAILED;
  }
}

export async function logoutAction(): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch (error) {
    console.error("admin.logout_failed", { message: String(error) });
  }
  redirect(LOGIN_PATH);
}
