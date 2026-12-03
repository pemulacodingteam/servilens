"use client";

import { useLottiePlayer } from "./use-lottie-player";

type Props = {
  src: string;
  // Ukuran animasi dalam piksel CSS. Digambar 1:1, tidak diskalakan, jadi
  // lebar induk harus sama dengan `width`.
  width: number;
  height: number;
  // Kapan lapisan tampil, mis. "hidden @min-[478px]:block". Selama disembunyikan
  // (display: none) animasi tidak diunduh sama sekali.
  className: string;
};

// Lapisan animasi di atas konten yang sudah lengkap dengan sendirinya (bukan
// pengganti konten). Tidak menangkap klik dan dipangkas oleh induknya.
// Unduhan ditunda sampai halaman selesai dimuat agar tidak mengganggu LCP.
export function LottieOverlay({ src, width, height, className }: Props) {
  const { stageRef, hostRef } = useLottiePlayer(src, { afterLoad: true });

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${className}`}
    >
      <div
        ref={hostRef}
        className="absolute left-0 top-0 opacity-0 transition-opacity duration-300"
        style={{ width, height }}
      />
    </div>
  );
}
