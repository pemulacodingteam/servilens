import "server-only";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getAuthEnv } from "@/lib/env";

type CookieToSet = { name: string; value: string; options: CookieOptions };

// Sesi admin berakhir mutlak satu jam, sama dengan umur token akses. Tanpa
// ini pustaka memberi cookie berumur sekitar 400 hari. Path dibatasi karena
// hanya area admin yang membaca sesi.
export const ADMIN_COOKIE_MAX_AGE_SECONDS = 3600;
export const ADMIN_COOKIE_PATH = "/admin";

// Klien sesi admin. Memakai kunci publik, jadi tunduk pada RLS dan hanya
// dipakai untuk memeriksa siapa yang masuk. Cookie sesi selalu HttpOnly.
export async function createSupabaseServerClient() {
  const env = getAuthEnv();
  const cookieStore = await cookies();

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (items: CookieToSet[]) => {
          try {
            for (const { name, value, options } of items) {
              // Penghapusan cookie (maxAge 0) harus tetap menghapus.
              const removing =
                options.maxAge !== undefined && options.maxAge <= 0;
              cookieStore.set(name, value, {
                ...options,
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: ADMIN_COOKIE_PATH,
                maxAge: removing ? 0 : ADMIN_COOKIE_MAX_AGE_SECONDS,
              });
            }
          } catch {
            // Komponen server tidak boleh menulis cookie. Aksi server boleh,
            // dan hanya aksi server (masuk, keluar) yang perlu menyimpan sesi.
          }
        },
      },
    },
  );
}
