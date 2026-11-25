"use server";

import { redirect } from "next/navigation";
import { isRegisteredAdmin } from "@/lib/admin/session";
import { LoginInputSchema, type LoginState } from "@/lib/admin/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const INVALID: LoginState = {
  status: "error",
  message: "Email atau kata sandi salah.",
};

type Outcome = "ok" | "invalid" | "unavailable";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

// Pesan galat sama untuk email tak dikenal, kata sandi salah, dan akun yang
// bukan admin, supaya tidak ada petunjuk akun mana yang ada.
async function authenticate(email: string, password: string): Promise<Outcome> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) return "invalid";

    if (await isRegisteredAdmin(data.user.id)) return "ok";
  } catch (error) {
    console.error(`admin.login_failed: ${String(error)}`);
    await signOutQuietly();
    return "unavailable";
  }

  await signOutQuietly();
  return "invalid";
}

// Sesi tidak boleh tertinggal bila pemeriksaan admin gagal atau akunnya
// bukan admin, supaya halaman berikutnya tidak memakai sesi setengah jadi.
async function signOutQuietly(): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch (error) {
    console.error(`admin.signout_failed: ${String(error)}`);
  }
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = LoginInputSchema.safeParse({
    email: field(formData, "email").trim(),
    password: field(formData, "password"),
  });
  if (!parsed.success) return INVALID;

  const outcome = await authenticate(parsed.data.email, parsed.data.password);
  if (outcome === "unavailable") {
    return {
      status: "error",
      message: "Masuk belum bisa diproses. Coba lagi nanti.",
    };
  }
  if (outcome === "invalid") return INVALID;

  redirect("/admin");
}
