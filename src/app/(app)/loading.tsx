// Tampil saat halaman dinamis (laporan, indeks) sedang dimuat. Tinggi kerangka
// mengikuti pola halaman asli supaya tidak ada lompatan tata letak.
export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Memuat halaman</span>
      <div aria-hidden="true" className="flex flex-col gap-[18px]">
        <div className="max-w-[720px] animate-pulse">
          <div className="h-3 w-24 rounded bg-app-input" />
          <div className="mt-3 h-6 w-3/4 rounded bg-app-input" />
          <div className="mt-3 h-4 w-full max-w-[560px] rounded bg-app-input" />
        </div>
        <div className="h-[280px] animate-pulse rounded-[10px] border border-app-border bg-app-subtle" />
      </div>
    </div>
  );
}
