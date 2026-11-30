import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";
import { BrandMark } from "@/components/ui/brand-mark";
import { getAdminSession } from "@/lib/admin/session";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Masuk" };

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if ((await getAdminSession()) !== null) redirect("/admin");

  return (
    <main className="flex flex-1 items-center justify-center bg-app-subtle px-4 py-12">
      <div className="w-full max-w-[400px] rounded-card border border-app-border bg-white px-6 py-7 shadow-card">
        <div className="mb-5 flex items-center gap-2.5">
          <BrandMark size={32} />
          <div>
            <p className="text-body-sm font-semibold text-app-text">
              {SITE.name}
            </p>
            <p className="text-xs text-app-muted">Panel admin</p>
          </div>
        </div>
        <h1 className="mb-1 text-[20px] font-semibold tracking-[-0.02em] text-app-text">
          Masuk admin
        </h1>
        <p className="mb-5 text-body-sm leading-[1.55] text-app-muted">
          Khusus pengelola. Warga tidak perlu akun untuk melapor.
        </p>
        <LoginForm />
        <Link
          href="/"
          className="mt-5 inline-flex min-h-11 items-center text-body-sm font-medium text-app-primary-ink underline-offset-2 hover:underline"
        >
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
