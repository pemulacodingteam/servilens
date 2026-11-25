import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const LOGIN_PATH = "/admin/masuk";

export type AdminSession = { userId: string; email: string };

export async function isRegisteredAdmin(userId: string): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Gagal memeriksa admin (${error.code ?? "?"})`);
  return data !== null;
}

// getUser memvalidasi token ke server Auth, tidak hanya membaca cookie.
// Masuk saja tidak cukup: akun harus terdaftar di admin_users.
export const getAdminSession = cache(
  async (): Promise<AdminSession | null> => {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      if (!(await isRegisteredAdmin(data.user.id))) return null;
      return { userId: data.user.id, email: data.user.email ?? "" };
    } catch (error) {
      // Pesan ikut di teks utama karena overlay Next.js menampilkan objek
      // kedua sebagai {} dan menyembunyikan penyebabnya.
      console.error(`admin.session_failed: ${String(error)}`);
      return null;
    }
  },
);

// Wajib dipanggil di setiap halaman dan aksi admin. Pemeriksaan di layout
// saja tidak cukup karena layout dan halaman dirender terpisah.
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (session === null) redirect(LOGIN_PATH);
  return session;
}
