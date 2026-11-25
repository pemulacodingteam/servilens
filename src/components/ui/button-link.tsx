import type { ComponentPropsWithoutRef } from "react";

const VARIANTS = {
  outline:
    "border-[#d4d4d8] bg-white text-ink hover:border-[#a1a1aa] hover:bg-[#f4f4f5] active:bg-[#ececee]",
  black: "border-black bg-black text-white hover:opacity-90 active:opacity-75",
  white: "border-white bg-white text-black hover:opacity-90 active:opacity-75",
} as const;

type Props = ComponentPropsWithoutRef<"a"> & {
  variant?: keyof typeof VARIANTS;
};

// Warna pressed dipasang di tiap varian karena highlight tap bawaan browser dimatikan.
export function ButtonLink({
  variant = "black",
  className = "",
  ...props
}: Props) {
  return (
    <a
      className={`inline-flex min-h-11 items-center gap-2 rounded-control border px-5 py-2.5 text-sm font-semibold transition-[background-color,border-color,opacity,transform] duration-150 active:scale-[0.98] [-webkit-tap-highlight-color:transparent] ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
