"use client";

import { useEffect } from "react";
import { useLottiePlayer } from "./use-lottie-player";

type Props = {
  src: string;
  // Ukuran animasi dalam piksel CSS. Digambar 1:1, tidak diskalakan, dan
  // dipasang rata kanan: `width` harus sama dengan atau lebih besar dari lebar
  // induk, `height` harus persis sama dengan tinggi induk.
  width: number;
  height: number;
  // Kapan lapisan tampil, mis. "hidden @sm:block". Selama disembunyikan
  // (display: none) animasi tidak diunduh sama sekali.
  className?: string;
};

// Lapisan animasi di atas konten yang sudah lengkap dengan sendirinya (bukan
// pengganti konten). Tidak menangkap klik dan dipangkas oleh induknya.
// Unduhan ditunda sampai halaman selesai dimuat agar tidak mengganggu LCP.
export function LottieOverlay({ src, width, height, className = "" }: Props) {
  const { stageRef, hostRef } = useLottiePlayer(src, { afterLoad: true });

  // Animasi digambar untuk satu geometri. Bila induknya tidak persis setinggi
  // itu (nama baris membungkus di layar sangat sempit, teks diperbesar) atau
  // lebih lebar dari animasi, lapisan disembunyikan: lebih baik kartu statis
  // daripada sorotan yang meleset dari barisnya.
  useEffect(() => {
    const stage = stageRef.current;
    if (stage === null) return;
    const box = stage.parentElement;
    if (box === null) return;

    const check = () => {
      const fits =
        Math.abs(box.clientHeight - height) <= 1 && box.clientWidth <= width;
      stage.style.display = fits ? "" : "none";
    };
    if (typeof ResizeObserver === "undefined") {
      stage.style.display = "none";
      return;
    }
    check();
    const observer = new ResizeObserver(check);
    observer.observe(box);
    return () => observer.disconnect();
  }, [stageRef, width, height]);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${className}`}
    >
      <div
        ref={hostRef}
        className="absolute right-0 top-0 opacity-0 transition-opacity duration-300"
        style={{ width, height }}
      />
    </div>
  );
}
