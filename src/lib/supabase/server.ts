import "server-only";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getAuthEnv } from "@/lib/env";

type CookieToSet = { name: string; value: string; options: CookieOptions };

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
              cookieStore.set(name, value, {
                ...options,
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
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
