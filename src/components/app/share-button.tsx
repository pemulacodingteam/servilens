"use client";

import { useEffect, useRef, useState } from "react";
import { buildShareUrl } from "@/lib/share";
import { BUTTON_SECONDARY } from "./styles";

type Props = { title: string; text: string };
type Status = "idle" | "copied" | "failed";

const MESSAGE_MS = 4000;
const MESSAGE: Record<Status, string> = {
  idle: "",
  copied: "Tautan disalin",
  failed: "Tidak bisa menyalin otomatis. Salin dari bilah alamat.",
};

// Memakai menu bagikan bawaan perangkat bila ada (HP, sebagian browser
// desktop). Bila tidak ada atau gagal, tautan disalin ke papan klip. Membatalkan
// menu bagikan tidak dianggap galat. Tautan dibaca saat tombol ditekan, jadi
// selalu alamat halaman yang sedang dibuka, tanpa query dan fragmen. Teks yang
// dibagikan tidak memuat angka skor, supaya tidak basi.
export function ShareButton({ title, text }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  function announce(next: Status) {
    setStatus(next);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), MESSAGE_MS);
  }

  async function handleShare() {
    const url = buildShareUrl(window.location.href);
    if (url === null) return;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        // Gagal karena alasan lain: lanjut menyalin tautan.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      announce("copied");
    } catch {
      announce("failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 print:hidden">
      <button type="button" onClick={handleShare} className={BUTTON_SECONDARY}>
        Bagikan
      </button>
      <span role="status" className="text-xs text-app-muted">
        {MESSAGE[status]}
      </span>
    </div>
  );
}
