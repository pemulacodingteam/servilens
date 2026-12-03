"use client";

import { useLottiePlayer } from "./use-lottie-player";

type Props = {
  src: string;
  // Ukuran animasi dalam piksel CSS. Digambar 1:1, tidak diskalakan.
  width: number;
  height: number;
};

// Lapisan animasi di atas konten yang sudah lengkap dengan sendirinya (bukan
// pengganti konten). Dipasang rata kanan dan dipangkas oleh induknya, jadi
// tetap pas bila induk lebih sempit dari `width`. Tidak menangkap klik, dan
// hanya tampil pada kartu selebar `@sm` ke atas, tempat tinggi baris tetap.
// Unduhan ditunda sampai halaman selesai dimuat agar tidak mengganggu LCP.
export function LottieOverlay({ src, width, height }: Props) {
  const { stageRef, hostRef } = useLottiePlayer(src, { afterLoad: true });

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 hidden overflow-hidden @sm:block"
    >
      <div
        ref={hostRef}
        className="absolute right-0 top-0 opacity-0 transition-opacity duration-300"
        style={{ width, height }}
      />
    </div>
  );
}
