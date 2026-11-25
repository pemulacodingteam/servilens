"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getBrowserYear = () => new Date().getFullYear();

// Halaman bisa dibuat statis, jadi tahun dari server membeku saat build.
// Snapshot browser memperbaruinya tanpa menjadikan seluruh halaman dinamis.
export function CopyrightYear({ fallbackYear }: { fallbackYear: number }) {
  const year = useSyncExternalStore(
    subscribe,
    getBrowserYear,
    () => fallbackYear,
  );
  return <span>{year}</span>;
}
