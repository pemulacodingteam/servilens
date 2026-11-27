"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { formatDuration, formatFee } from "@/lib/format";
import { blockScale, splitBlocks } from "@/lib/stats/chart";
import { BAND_LABEL, clarityBand } from "@/lib/stats/clarity";
import {
  SORT_LABEL,
  columnsToCsv,
  sortColumns,
  type SortMode,
} from "@/lib/stats/columns";
import { BUTTON_SECONDARY } from "@/components/app/styles";
import { BAND_BADGE } from "./band-style";

export type BlockColumn = {
  key: string;
  // Label singkat di bawah kolom (jenis biaya atau layanan).
  label: string;
  officeName: string;
  serviceName: string;
  compliant: number;
  over: number;
  score: number;
  officialFeeIdr: number;
  medianPaidIdr: number;
  medianDurationMinutes: number;
};

const MAX_ROWS = 10;
const CELL_PX = 8;
const GAP_PX = 3;
const SORT_MODES = Object.keys(SORT_LABEL) as SortMode[];

const CELL_GOOD = "bg-app-primary";
const CELL_OVER = "bg-tone-warning";
const CELL_EMPTY = "bg-app-track";

// Grafik blok laporan per kelompok (kantor, layanan, jenis biaya). Satu blok
// satu laporan, atau satu blok mewakili beberapa laporan bila kolomnya terlalu
// tinggi. Kolom berupa tombol: dipilih lewat hover, fokus, klik, atau tombol
// panah, dan kartu rincian di sebelah kanan menampilkan angka pastinya
// (aria-live). Kolom melebar mengisi ruang yang ada, kartu rincian menjadi
// kolom sendiri supaya sejajar dengan grafik. Tinggi kartu rincian dikunci
// (nama kantor maksimal tiga baris, nama layanan dua baris) supaya grafik tidak
// memanjang atau memendek saat kolom lain dipilih. Bawaan memilih kelompok dengan
// skor terendah karena paling perlu dilihat.
export function ReportBlocks({ columns }: { columns: readonly BlockColumn[] }) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const sorted = useMemo(
    () => sortColumns(columns, sortMode),
    [columns, sortMode],
  );
  if (columns.length === 0) return null;

  const lowest = columns.reduce((a, b) => (b.score < a.score ? b : a));
  const active = columns.find((column) => column.key === activeKey) ?? lowest;
  const activeTotal = active.compliant + active.over;
  const activeBand = clarityBand(active.score);

  // Skala dihitung dari semua kolom, bukan dari urutan, supaya tinggi tidak
  // berubah saat diurutkan ulang.
  const maxCount = Math.max(...columns.map((c) => c.compliant + c.over));
  const { unit, rows } = blockScale(maxCount, MAX_ROWS);
  const areaHeight = rows * CELL_PX + (rows - 1) * GAP_PX;
  const ticks = [rows * unit, Math.round((rows * unit) / 2), 0];

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
    );
    const current = buttons.findIndex((b) => b === document.activeElement);
    if (current === -1) return;
    event.preventDefault();
    const last = buttons.length - 1;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? last
          : Math.min(
              last,
              Math.max(0, current + (event.key === "ArrowRight" ? 1 : -1)),
            );
    buttons[next]?.focus();
  }

  function downloadCsv() {
    // BOM supaya Excel membaca UTF-8 dengan benar.
    const blob = new Blob(["﻿", columnsToCsv(sorted)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "servilens-laporan-per-layanan.csv";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-4">
      <div className="flex flex-col gap-3 app:flex-row app:flex-wrap app:items-center app:justify-between">
        <div className="flex items-center gap-2">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-xs text-app-muted app:flex-none">
            Urutkan
            <select
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              className="min-h-11 min-w-0 flex-1 rounded-field border border-app-border-control bg-white px-3 text-sm text-app-text-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-app-primary app:min-h-10 app:flex-none"
            >
              {SORT_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {SORT_LABEL[mode]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={downloadCsv}
            className={BUTTON_SECONDARY}
          >
            Unduh data
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-2 text-xs text-app-muted">
            <span className={`size-2 rounded-[2px] ${CELL_GOOD}`} />
            Sesuai tarif
          </span>
          <span className="inline-flex items-center gap-2 text-xs text-app-muted">
            <span className={`size-2 rounded-[2px] ${CELL_OVER}`} />
            Di atas tarif
          </span>
        </div>
      </div>
      {unit > 1 ? (
        <p className="mt-2 text-right text-xs text-app-muted">
          1 blok = {unit} laporan
        </p>
      ) : null}

      <div className="mt-4 grid grid-cols-1 gap-4 wide:grid-cols-[minmax(0,1fr)_212px] wide:gap-6">
        <div className="flex h-full min-w-0 gap-3">
          <div
            aria-hidden="true"
            // Sumbu meregang bersama area blok. mt-1 mengimbangi p-1 tombol, mb-9
            // (36 px) mengimbangi jarak, label (h-4), p-1 tombol, dan pb-1 pembungkus.
            style={{ minHeight: areaHeight }}
            className="mb-9 mt-1 flex w-7 shrink-0 flex-col items-end justify-between text-xs leading-none text-app-muted tabular-nums"
          >
            {ticks.map((tick, index) => (
              <span key={index}>{tick}</span>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 flex-col overflow-x-auto pb-1">
            <ul
              onKeyDown={handleKeyDown}
              className="flex w-full min-w-max flex-1 gap-2"
            >
              {sorted.map((column, columnIndex) => {
                const blocks = splitBlocks(
                  column.compliant,
                  column.over,
                  unit,
                  rows,
                );
                const selected = column.key === active.key;
                return (
                  <li
                    key={column.key}
                    className="flex min-w-14 max-w-[120px] flex-1"
                  >
                    <button
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${column.officeName}, ${column.serviceName}: ${column.compliant} dari ${column.compliant + column.over} pelapor membayar sesuai tarif resmi`}
                      onMouseEnter={() => setActiveKey(column.key)}
                      onFocus={() => setActiveKey(column.key)}
                      onClick={() => setActiveKey(column.key)}
                      className={`flex w-full flex-col gap-2 rounded-field p-1 transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-app-primary ${
                        selected ? "bg-app-subtle" : "hover:bg-app-subtle"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ minHeight: areaHeight }}
                        className="flex flex-1 flex-col-reverse gap-[3px]"
                      >
                        {Array.from({ length: rows }, (_, index) => {
                          const filled = index < blocks.good + blocks.over;
                          const tone =
                            index < blocks.good ? CELL_GOOD : CELL_OVER;
                          return (
                            <span
                              key={index}
                              style={
                                filled
                                  ? {
                                      animationDelay: `${columnIndex * 70 + index * 25}ms`,
                                    }
                                  : undefined
                              }
                              className={`min-h-2 w-full flex-1 rounded-[3px] ${
                                filled ? `block-in ${tone}` : CELL_EMPTY
                              }`}
                            />
                          );
                        })}
                      </span>
                      <span className="block h-4 truncate text-center text-xs leading-4 text-app-muted">
                        {column.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div
          aria-live="polite"
          className="flex flex-col justify-between rounded-panel border border-app-border bg-white p-4 shadow-tooltip"
        >
          <p
            title={active.officeName}
            className="line-clamp-3 min-h-10 text-sm font-semibold leading-5 text-app-text wide:h-15"
          >
            {active.officeName}
          </p>
          <p
            title={active.serviceName}
            className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-app-muted wide:h-8"
          >
            {active.serviceName}
          </p>
          <dl className="mt-3 flex flex-col gap-2 text-xs">
            <TooltipRow
              swatch={CELL_GOOD}
              label="Sesuai tarif"
              value={`${active.compliant} / ${activeTotal}`}
            />
            <TooltipRow
              swatch={CELL_OVER}
              label="Di atas tarif"
              value={`${active.over} / ${activeTotal}`}
            />
            <TooltipRow
              swatch="bg-app-border-control"
              label="Skor"
              value={`${active.score}%`}
            />
          </dl>
          <dl className="mt-3 flex flex-col gap-2 border-t border-app-border-subtle pt-3 text-xs">
            <PlainRow
              label="Tarif resmi"
              value={formatFee(active.officialFeeIdr)}
            />
            <PlainRow
              label="Umumnya dibayar"
              value={formatFee(active.medianPaidIdr)}
              warn={active.medianPaidIdr > active.officialFeeIdr}
            />
            <PlainRow
              label="Umumnya proses"
              value={formatDuration(active.medianDurationMinutes)}
            />
          </dl>
          <p
            className={`mt-3 inline-block self-start rounded-full px-3 py-1 text-xs font-semibold ${BAND_BADGE[activeBand]}`}
          >
            {BAND_LABEL[activeBand]}
          </p>
        </div>
      </div>
    </div>
  );
}

function TooltipRow({
  swatch,
  label,
  value,
}: {
  swatch: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="inline-flex items-center gap-2 text-app-muted">
        <span className={`h-3 w-[3px] rounded-[2px] ${swatch}`} />
        {label}
      </dt>
      <dd className="font-semibold text-app-text tabular-nums">{value}</dd>
    </div>
  );
}

function PlainRow({
  label,
  value,
  warn = false,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-app-muted">{label}</dt>
      <dd
        className={`text-right font-semibold tabular-nums ${warn ? "text-warn" : "text-app-text"}`}
      >
        {value}
      </dd>
    </div>
  );
}
