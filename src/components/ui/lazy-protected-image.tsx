"use client";

import { useEffect, useRef } from "react";
import {
  cssUrl,
  protectedImageAttributes,
  type ProtectedImageProps,
} from "./protected-image-shared";

// background-image tidak mengenal loading="lazy", jadi gambar di bawah fold
// baru dimuat saat mendekati viewport. Tanpa IntersectionObserver gambar
// langsung dimuat. Style diatur langsung ke elemen agar tidak memicu render ulang.
export function LazyProtectedImage(props: ProtectedImageProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { src } = props;

  useEffect(() => {
    const element = ref.current;
    if (element === null) return;

    const load = () => {
      element.style.backgroundImage = cssUrl(src);
    };
    if (!("IntersectionObserver" in window)) {
      load();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          load();
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [src]);

  return <div ref={ref} {...protectedImageAttributes(props)} />;
}
