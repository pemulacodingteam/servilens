"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Panel } from "@/components/app/panel";
import { BUTTON_PRIMARY, LINK_TEXT } from "@/components/app/styles";

type Props = { error: Error & { digest?: string }; reset: () => void };

export default function AppError({ error, reset }: Props) {
  useEffect(() => {
    console.error("app.render_failed", { digest: error.digest });
  }, [error]);

  return (
    <Panel id="gagal-memuat" title="Halaman ini belum bisa dibuka">
      <p className="max-w-[520px] text-sm leading-relaxed text-app-muted">
        Ada gangguan saat memuat halaman. Datamu aman. Coba lagi, atau kembali
        ke daftar layanan.
      </p>
      <div className="mt-4 flex flex-col gap-3 app:flex-row app:flex-wrap app:items-center">
        <button type="button" onClick={reset} className={BUTTON_PRIMARY}>
          Coba lagi
        </button>
        <Link href="/layanan" className={LINK_TEXT}>
          Lihat daftar layanan
        </Link>
      </div>
    </Panel>
  );
}
