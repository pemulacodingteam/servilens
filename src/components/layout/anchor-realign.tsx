"use client";

import { useEffect } from "react";

// Setelah refresh dengan #hash, font dan gambar yang baru selesai dimuat bisa
// menggeser tata letak, sehingga tujuan tautan melenceng dari posisi awal.
// Komponen ini menyejajarkan ulang sekali setelah font siap, tetapi hanya
// bila pengunjung belum menggulir sendiri.
export function AnchorRealign() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    let userMoved = false;
    const markMoved = () => {
      userMoved = true;
    };
    const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    for (const name of events) {
      window.addEventListener(name, markMoved, { once: true, passive: true });
    }

    let cancelled = false;
    const realign = () => {
      if (cancelled || userMoved) return;
      const target = document.getElementById(id);
      if (!target) return;
      const html = document.documentElement;
      const previous = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      target.scrollIntoView({ block: "start" });
      html.style.scrollBehavior = previous;
    };

    void document.fonts.ready.then(realign);

    return () => {
      cancelled = true;
      for (const name of events) window.removeEventListener(name, markMoved);
    };
  }, []);

  return null;
}
