"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Panel } from "@/components/app/panel";

type Props = { error: Error & { digest?: string }; reset: () => void };

export default function AppError({ error, reset }: Props) {
  useEffect(() => {
    console.error("app.render_failed", { digest: error.digest });
  }, [error]);

  return (
    <Panel id="gagal-memuat" title="Halaman ini belum bisa dibuka">
      <p className="max-w-[520px] text-body-sm leading-[1.6] text-app-muted">
        Ada gangguan saat memuat halaman. Datamu aman. Coba lagi, atau kembali
        ke daftar layanan.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center rounded-md bg-app-primary px-3.5 text-body-sm font-semibold text-white transition-colors duration-150 hover:bg-app-primary-hover app:min-h-9"
        >
          Coba lagi
        </button>
        <Link
          href="/layanan"
          className="inline-flex min-h-11 items-center text-body-sm font-medium text-app-primary underline-offset-2 hover:underline"
        >
          Lihat daftar layanan
        </Link>
      </div>
    </Panel>
  );
}
