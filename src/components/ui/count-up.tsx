"use client";

import { useEffect, useRef } from "react";

type Props = { value: number; duration?: number };

// Angka naik dari 0 ke nilai akhir saat mulai terlihat. HTML server sudah memuat
// nilai akhir, jadi tanpa JavaScript angka tetap benar. Hanya isi node teks yang
// diubah (bukan node-nya), supaya React tetap memegang node yang sama. Pembaca
// layar membaca nilai akhir lewat teks tersembunyi, bukan angka yang sedang naik.
export function CountUp({ value, duration = 900 }: Props) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const element = ref.current;
    const textNode = element?.firstChild;
    if (!element || !textNode) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    let frame = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        textNode.nodeValue = String(Math.round(value * eased));
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          textNode.nodeValue = String(value);
        }
      };
      textNode.nodeValue = "0";
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      textNode.nodeValue = String(value);
    };
  }, [value, duration]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">
        {value}
      </span>
    </>
  );
}
