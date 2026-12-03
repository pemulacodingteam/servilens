"use client";

import { useEffect, useRef } from "react";
import type { Player } from "./engine";

type Options = {
  // Dipanggil sekali setelah animasi siap diputar.
  onReady?: () => void;
  // Tunda unduhan sampai halaman selesai dimuat dan peramban senggang. Dipakai
  // untuk animasi di layar pertama, supaya tidak bersaing dengan LCP.
  afterLoad?: boolean;
};

// Menunda pekerjaan sampai `load` selesai dan peramban senggang. Mengembalikan
// fungsi pembatal.
function runWhenIdle(task: () => void): () => void {
  let cancelled = false;
  let idleId: number | null = null;
  let timerId: ReturnType<typeof setTimeout> | null = null;

  const schedule = () => {
    if (cancelled) return;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(task, { timeout: 2000 });
    } else {
      timerId = setTimeout(task, 200);
    }
  };

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });

  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
    if (idleId !== null) window.cancelIdleCallback(idleId);
    if (timerId !== null) clearTimeout(timerId);
  };
}

// Pustaka pemutar dan berkas JSON baru diunduh saat panggung mendekati layar,
// dan animasi hanya berjalan selama panggung terlihat dan tab aktif.
// Preferensi "kurangi gerak" menampilkan satu bingkai diam. Status ditulis
// langsung ke elemen agar tidak memicu render ulang.
export function useLottiePlayer(
  src: string,
  { onReady, afterLoad = false }: Options = {},
) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const host = hostRef.current;
    if (stage === null || host === null) return;

    const controller = new AbortController();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let player: Player | null = null;
    let inView = false;
    let started = false;
    let disposed = false;
    let cancelIdle: (() => void) | null = null;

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

    const load = async () => {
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
        onReady?.();
        sync();
      } catch (error) {
        if (disposed) return;
        // Tampilan statis tetap tampil, jadi kegagalan ini tidak menghalangi halaman.
        console.warn("Animasi tidak dimuat, memakai tampilan statis.", error);
      }
    };

    const start = () => {
      if (started) return;
      started = true;
      if (afterLoad) cancelIdle = runWhenIdle(() => void load());
      else void load();
    };

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          if (inView) start();
          sync();
        },
        { rootMargin: "200px 0px" },
      );
      observer.observe(stage);
    } else {
      inView = true;
      start();
    }

    document.addEventListener("visibilitychange", sync);
    reduceMotion.addEventListener("change", sync);
    return () => {
      disposed = true;
      controller.abort();
      cancelIdle?.();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduceMotion.removeEventListener("change", sync);
      player?.destroy();
    };
  }, [src, onReady, afterLoad]);

  return { stageRef, hostRef };
}
