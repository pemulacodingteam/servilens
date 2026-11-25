const RUPIAH = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const DATE_ID = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatRupiah(amountIdr: number): string {
  return RUPIAH.format(amountIdr);
}

// Nol berarti layanan memang tidak dipungut biaya, bukan data kosong.
export function formatFee(amountIdr: number): string {
  return amountIdr === 0 ? "Gratis" : formatRupiah(amountIdr);
}

export function formatFeeRange(amountsIdr: readonly number[]): string {
  if (amountsIdr.length === 0) return "-";
  const min = Math.min(...amountsIdr);
  const max = Math.max(...amountsIdr);
  return min === max
    ? formatFee(min)
    : `${formatFee(min)} - ${formatFee(max)}`;
}

// Tanggal ISO (YYYY-MM-DD) dibaca sebagai UTC agar tidak bergeser oleh zona waktu.
export function formatDateId(isoDate: string): string {
  return DATE_ID.format(new Date(`${isoDate}T00:00:00Z`));
}

const ONE_DECIMAL = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 1,
});

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} menit`;
  if (minutes < 1440) return `${ONE_DECIMAL.format(minutes / 60)} jam`;
  return `${ONE_DECIMAL.format(minutes / 1440)} hari`;
}
