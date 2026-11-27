const DATE_TIME_JAKARTA = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
  hour12: false,
});

// Cap waktu dari basis data (ISO dengan zona) ditampilkan dalam WIB.
export function formatDateTimeJakarta(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return "-";
  return `${DATE_TIME_JAKARTA.format(date)} WIB`;
}

export const AUDIT_ACTION_LABEL = {
  "report.reject": "Menolak laporan",
  "report.restore": "Menyetujui atau memulihkan laporan",
  "office.activate": "Mengaktifkan kantor",
  "office.deactivate": "Menonaktifkan kantor",
} as const;

export function shortId(id: string): string {
  return id.slice(0, 8);
}
