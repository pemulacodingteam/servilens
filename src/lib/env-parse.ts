import { z } from "zod";

const SupabaseUrlSchema = z
  .url()
  .refine(
    (value) =>
      value.startsWith("https://") ||
      value.startsWith("http://127.0.0.1") ||
      value.startsWith("http://localhost"),
    { message: "harus https, atau localhost untuk pengembangan lokal" },
  );

const ServerEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: SupabaseUrlSchema,
  SUPABASE_SECRET_KEY: z.string().min(1),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  RATE_LIMIT_SALT: z.string().min(16).optional(),
});

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

const AuthEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: SupabaseUrlSchema,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type AuthEnv = z.infer<typeof AuthEnvSchema>;

// Pesan galat hanya memuat nama variabel, tidak pernah nilainya.
export function parseServerEnv(
  source: Readonly<Record<string, string | undefined>>,
): ServerEnv {
  const candidate = {
    NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(
      source.NEXT_PUBLIC_SUPABASE_URL,
    ),
    SUPABASE_SECRET_KEY: emptyToUndefined(source.SUPABASE_SECRET_KEY),
    TURNSTILE_SECRET_KEY: emptyToUndefined(source.TURNSTILE_SECRET_KEY),
    RATE_LIMIT_SALT: emptyToUndefined(source.RATE_LIMIT_SALT),
  };

  const result = ServerEnvSchema.safeParse(candidate);
  if (result.success) return result.data;

  const names = [
    ...new Set(result.error.issues.map((issue) => String(issue.path[0]))),
  ];
  throw new Error(`Konfigurasi server tidak valid: ${names.join(", ")}`);
}

function emptyToUndefined(value: string | undefined): string | undefined {
  return value === undefined || value.trim() === "" ? undefined : value.trim();
}

// Konfigurasi masuk admin. Hanya memuat kunci publik, bukan kunci rahasia.
export function parseAuthEnv(
  source: Readonly<Record<string, string | undefined>>,
): AuthEnv {
  const result = AuthEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(source.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: emptyToUndefined(
      source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
  });
  if (result.success) return result.data;

  const names = [
    ...new Set(result.error.issues.map((issue) => String(issue.path[0]))),
  ];
  throw new Error(`Konfigurasi masuk tidak valid: ${names.join(", ")}`);
}
