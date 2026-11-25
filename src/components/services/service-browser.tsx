"use client";

import { useMemo, useState } from "react";
import { filterServiceItems, type ServiceListItem } from "@/lib/services/list";
import { ServiceCard } from "./service-card";

export function ServiceBrowser({
  items,
}: {
  items: readonly ServiceListItem[];
}) {
  const [query, setQuery] = useState("");
  const results = useMemo(
    () => filterServiceItems(items, query),
    [items, query],
  );
  const searching = query.trim() !== "";

  return (
    <section
      aria-labelledby="cari-layanan-title"
      className="flex flex-col gap-3.5"
    >
      <h2 id="cari-layanan-title" className="sr-only">
        Cari dan pilih layanan
      </h2>

      <div role="search" className="flex max-w-[520px] flex-col gap-1.5">
        <label
          htmlFor="cari-layanan"
          className="text-xs font-semibold text-app-text"
        >
          Cari layanan
        </label>
        <input
          id="cari-layanan"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Misalnya SIM, Kartu Keluarga, atau SKCK"
          autoComplete="off"
          maxLength={80}
          className="h-11 w-full rounded-md border border-app-border-control bg-white px-3 text-base app:text-body-sm text-app-text placeholder:text-app-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-app-primary"
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {results.length} layanan ditemukan
      </p>

      {results.length === 0 ? (
        <p className="rounded-card border border-app-border bg-app-subtle p-4 text-body-sm leading-[1.6] text-app-muted">
          Belum ada layanan yang cocok dengan “{query.trim()}”. Coba kata lain,
          misalnya nama layanan atau nama instansinya. Layanan lain akan
          ditambahkan bertahap.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3.5 app:grid-cols-2 wide:grid-cols-3">
          {results.map((item) => (
            <li key={item.slug} className="min-w-0">
              <ServiceCard service={item} />
            </li>
          ))}
        </ul>
      )}

      {searching && results.length > 0 ? (
        <p className="text-xs text-app-muted">
          Menampilkan {results.length} dari {items.length} layanan.
        </p>
      ) : null}
    </section>
  );
}
