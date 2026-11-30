"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { BUTTON_SECONDARY, LINK_TEXT } from "@/components/app/styles";
import { countChecked, toggleLabel } from "@/lib/services/checklist";
import {
  loadChecklist,
  saveChecklist,
} from "@/lib/services/checklist-storage";
import type { NoteItem } from "@/lib/services/schema";

type Props = {
  serviceSlug: string;
  serviceName: string;
  items: readonly NoteItem[];
};

const subscribeNever = () => () => {};

// Server dan render pertama di browser sama-sama tanpa centang, supaya HTML
// cocok saat hidrasi. Setelah terhidrasi, isi dimuat ulang dari perangkat
// lewat key baru (pola yang sama dengan form lapor).
export function DocumentChecklist(props: Props) {
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return (
    <ChecklistBody
      key={hydrated ? "client" : "server"}
      restore={hydrated}
      {...props}
    />
  );
}

function ChecklistBody({
  restore,
  serviceSlug,
  serviceName,
  items,
}: Props & { restore: boolean }) {
  const labels = items.map((item) => item.label);
  const [checked, setChecked] = useState<string[]>(() =>
    restore ? loadChecklist(serviceSlug, labels) : [],
  );

  // Penyimpanan hanya berisi label yang dicentang. Daftar kosong menghapus
  // catatannya.
  useEffect(() => {
    if (restore) saveChecklist(serviceSlug, checked);
  }, [restore, serviceSlug, checked]);

  const total = items.length;
  const done = countChecked(checked, labels);
  const allDone = total > 0 && done === total;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 app:flex-row app:items-center app:justify-between print:hidden">
        <p
          role="status"
          className={`text-sm font-semibold ${allDone ? "text-app-success-text" : "text-app-text"}`}
        >
          {allDone
            ? "Semua dokumen sudah siap"
            : `${done} dari ${total} dokumen siap`}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {done > 0 ? (
            <button
              type="button"
              onClick={() => setChecked([])}
              className={LINK_TEXT}
            >
              Kosongkan centang
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => window.print()}
            className={BUTTON_SECONDARY}
          >
            Cetak daftar
          </button>
        </div>
      </div>

      <p className="hidden text-sm font-semibold text-app-text print:block">
        Daftar dokumen: {serviceName}
      </p>

      <fieldset className="min-w-0">
        <legend className="sr-only">
          Centang dokumen yang sudah kamu siapkan
        </legend>
        <ul className="-my-3 flex flex-col">
          {items.map((item) => {
            const isChecked = checked.includes(item.label);
            return (
              <li
                key={item.label}
                className="break-inside-avoid border-b border-app-border-subtle last:border-b-0"
              >
                <label className="flex min-h-11 cursor-pointer items-start gap-3 py-3">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() =>
                      setChecked((current) => toggleLabel(current, item.label))
                    }
                    className="mt-0.5 size-5 shrink-0 cursor-pointer accent-app-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary"
                  />
                  <span className="min-w-0">
                    <span
                      className={`block text-sm ${isChecked ? "text-app-muted" : "text-app-text"}`}
                    >
                      {item.label}
                    </span>
                    {item.note ? (
                      <span className="mt-1 block text-xs leading-normal text-app-muted">
                        {item.note}
                      </span>
                    ) : null}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </div>
  );
}
