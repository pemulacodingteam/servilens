// Gaya bersama area aplikasi. Satu sumber untuk kartu, tombol, dan kolom isian
// supaya jarak, radius, border, dan keadaan (default, hover, fokus, ditekan,
// nonaktif) sama di semua halaman. Kelas ditulis utuh agar terdeteksi Tailwind.

export const APP_CARD =
  "min-w-0 rounded-panel border border-app-border bg-white shadow-card";

const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-field px-4 text-sm font-semibold transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-70 app:min-h-10";

export const BUTTON_PRIMARY = `${BUTTON} bg-app-primary text-white hover:bg-app-primary-hover active:bg-app-primary-hover`;

export const BUTTON_SECONDARY = `${BUTTON} border border-app-border-control bg-white text-app-text-2 hover:bg-app-subtle active:bg-app-subtle-hover`;

export const LINK_TEXT =
  "inline-flex min-h-11 items-center rounded-field text-sm font-semibold text-app-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary app:min-h-10";

// 16px di HP supaya iOS tidak memperbesar halaman saat kolom difokuskan.
export const FIELD_CONTROL =
  "h-11 w-full min-w-0 rounded-field border border-app-border-control bg-white px-3 text-base text-app-text placeholder:text-app-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-app-primary aria-[invalid=true]:border-danger disabled:bg-app-input disabled:text-app-muted app:text-sm";
