"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Player } from "./engine";

type Props = {
  // URL berkas Lottie JSON, lewat assetUrl().
  src: string;
  // Tampilan statis yang sudah ada di HTML. Tetap dipakai selama animasi
  // belum siap, bila JavaScript mati, atau bila berkasnya gagal dimuat.
  fallback: ReactNode;
};

// Ruang animasi dipesan lewat aspect-ratio sejak HTML pertama, jadi tidak ada
// pergeseran tata letak saat animasi tiba. Pustaka pemutar dan berkas JSON baru
// diunduh saat panggung mendekati layar, dan animasi hanya berjalan selama
// panggung terlihat dan tab aktif. Preferensi "kurangi gerak" menampilkan satu
// bingkai diam. Status ditulis langsung ke elemen agar tidak memicu render ulang.
export function LottieStage({ src, fallback }: Props) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const host = hostRef.current;
    const fallbackBox = fallbackRef.current;
    if (stage === null || host === null || fallbackBox === null) return;

    const controller = new AbortController();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let player: Player | null = null;
    let inView = false;
    let started = false;
    let disposed = false;

    const sync = () => {
      if (player === null) return;
      if (reduceMotion.matches) {
        player.pause();
        player.goTo(player.posterFrame);
        return;
      }
      if (inView && !document.hidden) player.play();
      else player.pause();
    };

    const start = async () => {
      if (started) return;
      started = true;
      try {
        const [engine, response] = await Promise.all([
          import("./engine"),
          fetch(src, { signal: controller.signal }),
        ]);
        if (!response.ok) throw new Error(`Status ${response.status}`);
        const data: unknown = await response.json();
        if (disposed) return;
        if (!engine.isLottieData(data)) throw new Error("Format tidak dikenal");
        player = engine.createPlayer(host, data);
        host.style.opacity = "1";
        fallbackBox.style.opacity = "0";
        sync();
      } catch (error) {
        if (disposed) return;
        // Kartu statis tetap tampil, jadi kegagalan ini tidak menghalangi halaman.
        console.warn("Animasi tidak dimuat, memakai tampilan statis.", error);
      }
    };

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          if (inView) void start();
          sync();
        },
        { rootMargin: "200px 0px" },
      );
      observer.observe(stage);
    } else {
      inView = true;
      void start();
    }

    document.addEventListener("visibilitychange", sync);
    reduceMotion.addEventListener("change", sync);
    return () => {
      disposed = true;
      controller.abort();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduceMotion.removeEventListener("change", sync);
      player?.destroy();
    };
  }, [src]);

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
