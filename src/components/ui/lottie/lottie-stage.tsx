"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { useLottiePlayer } from "./use-lottie-player";

type Props = {
  // URL berkas Lottie JSON, lewat assetUrl().
  src: string;
  // Tampilan statis yang sudah ada di HTML. Tetap dipakai selama animasi
  // belum siap, bila JavaScript mati, atau bila berkasnya gagal dimuat.
  fallback: ReactNode;
};

// Ruang animasi dipesan lewat aspect-ratio sejak HTML pertama, jadi tidak ada
// pergeseran tata letak saat animasi tiba. Siklus unduh dan putar ada di
// useLottiePlayer.
export function LottieStage({ src, fallback }: Props) {
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const hideFallback = useCallback(() => {
    if (fallbackRef.current !== null) fallbackRef.current.style.opacity = "0";
  }, []);
  const { stageRef, hostRef } = useLottiePlayer(src, { onReady: hideFallback });

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="relative z-[1] aspect-[340/260] w-full max-w-[340px]"
    >
      <div
        ref={fallbackRef}
        className="absolute inset-0 flex items-center justify-center transition-opacity duration-300"
      >
        {fallback}
      </div>
      <div
        ref={hostRef}
        className="absolute inset-0 opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
