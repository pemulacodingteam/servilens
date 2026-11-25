"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isRegisteredAdmin } from "@/lib/admin/session";
import { LoginInputSchema, type LoginState } from "@/lib/admin/schema";
import { getServerEnv } from "@/lib/env";
import {
  consumeRateLimit,
  hashClient,
  LOGIN_ACCOUNT_RULE,
  LOGIN_IP_RULE,
  readClientIp,
  resolveSalt,
} from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const INVALID: LoginState = {
  status: "error",
  message: "Email atau kata sandi salah.",
};
const THROTTLED: LoginState = {
  status: "error",
  message: "Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.",
};
const UNAVAILABLE: LoginState = {
  status: "error",
  message: "Masuk belum bisa diproses. Coba lagi nanti.",
};

type Outcome = "ok" | "invalid" | "unavailable";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

type Attempt = { allowed: boolean; clientTag: string };

// Batas dipakai sebelum kata sandi diperiksa, per jaringan dan per akun, supaya
// tebakan kata sandi tidak bisa dilakukan tanpa batas. Yang disimpan hanya
// hash bergaram. Galat konfigurasi atau basis data berarti ditolak.
async function registerAttempt(email: string): Promise<Attempt | null> {
  const salt = resolveSalt(
    getServerEnv().RATE_LIMIT_SALT,
    process.env.NODE_ENV,
  );
  if (salt === null) {
    console.error("admin.login_config_invalid", { message: "RATE_LIMIT_SALT" });
    return null;
  }

  const ip = readClientIp(await headers(), process.env.NODE_ENV);
  const [ipHash, accountHash] = await Promise.all([
    hashClient(ip, salt),
    hashClient(`akun:${email.toLowerCase()}`, salt),
  ]);

  const client = createAdminClient();
  const ipAllowed = await consumeRateLimit(client, LOGIN_IP_RULE, ipHash);
  const accountAllowed = await consumeRateLimit(
    client,
    LOGIN_ACCOUNT_RULE,
    accountHash,
  );
  return {
    allowed: ipAllowed && accountAllowed,
    // Cukup untuk menghubungkan kejadian di log, tidak cukup untuk melacak IP.
    clientTag: ipHash.slice(0, 12),
  };
}

// Pesan galat sama untuk email tak dikenal, kata sandi salah, dan akun yang
// bukan admin, supaya tidak ada petunjuk akun mana yang ada.
async function authenticate(
  email: string,
  password: string,
  clientTag: string,
): Promise<Outcome> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) {
      console.warn("admin.login_failed", { client: clientTag });
      return "invalid";
    }

    if (await isRegisteredAdmin(data.user.id)) {
      console.info("admin.login_succeeded", {
        userId: data.user.id,
        client: clientTag,
      });
      return "ok";
    }
    console.warn("admin.login_not_admin", { client: clientTag });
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

  let attempt: Attempt | null;
  try {
    attempt = await registerAttempt(parsed.data.email);
  } catch (error) {
    console.error(`admin.login_limit_failed: ${String(error)}`);
    return UNAVAILABLE;
  }
  if (attempt === null) return UNAVAILABLE;
  if (!attempt.allowed) {
    console.warn("admin.login_throttled", { client: attempt.clientTag });
    return THROTTLED;
  }

  const outcome = await authenticate(
    parsed.data.email,
    parsed.data.password,
    attempt.clientTag,
  );
  if (outcome === "unavailable") return UNAVAILABLE;
  if (outcome === "invalid") return INVALID;

  redirect("/admin");
}
