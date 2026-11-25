"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  // Jeda dalam milidetik, dipakai untuk stagger antar elemen bersaudara.
  delay?: number;
  className?: string;
};

// Elemen muncul (fade dan naik) saat masuk viewport, sekali saja.
// Peningkatan bertahap: tanpa JavaScript atau IntersectionObserver konten tetap
// terlihat, dan elemen yang sudah terlihat saat dimuat tidak disembunyikan
// sehingga tidak ada kedipan. Status ditulis langsung ke atribut agar tidak
// memicu render ulang. Gaya ada di globals.css ([data-reveal]).
export function Reveal({ children, delay = 0, className = "" }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (element === null || !("IntersectionObserver" in window)) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    element.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.reveal = "shown";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
