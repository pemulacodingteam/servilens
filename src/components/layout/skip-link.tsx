// Tautan pertama di halaman: tersembunyi sampai difokus keyboard, lalu melompat
// ke konten utama (WCAG 2.4.1). Tujuannya <main id="konten-utama">.
export const MAIN_CONTENT_ID = "konten-utama";

export function SkipLink() {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-field focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:text-white"
    >
      Lewati ke konten
    </a>
  );
}
