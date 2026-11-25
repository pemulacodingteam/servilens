"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

type Props = { className?: string; "aria-label": string; children: ReactNode };

// Tautan logo ke beranda. Di beranda, Link biasa tidak melakukan apa-apa
// karena alamatnya sama. Di sini kliknya membersihkan #bagian dari alamat dan
// menggulir ke paling atas, sehingga refresh berikutnya juga mulai dari atas.
export function HomeLink({ className, children, ...rest }: Props) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const modified =
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0;
    if (modified || window.location.pathname !== "/") return;

    event.preventDefault();
    if (window.location.hash || window.location.search) {
      window.history.replaceState(null, "", "/");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Link href="/" onClick={handleClick} className={className} {...rest}>
      {children}
    </Link>
  );
}
