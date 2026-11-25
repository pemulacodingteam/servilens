import type { CSSProperties } from "react";

export type ProtectedImageProps = {
  src: string;
  // Tanpa label, gambar dianggap dekoratif dan disembunyikan dari pembaca layar.
  label?: string;
  // Ukuran dipakai untuk memesan ruang (aspect-ratio) supaya tidak ada layout shift.
  width?: number;
  height?: number;
  // Mengisi induk yang sudah relative. Dipakai untuk foto latar.
  fill?: boolean;
  fit?: "cover" | "contain";
  className?: string;
};

export type ProtectedImageAttributes = {
  className: string;
  style: CSSProperties;
  role?: "img";
  "aria-label"?: string;
  "aria-hidden"?: true;
};

// JSON.stringify menghasilkan string berkutip ganda dengan escape yang sah di CSS.
export function cssUrl(src: string): string {
  return `url(${JSON.stringify(src)})`;
}

export function protectedImageAttributes(
  props: ProtectedImageProps,
): ProtectedImageAttributes {
  const { label, width, height, fill = false, className = "" } = props;
  const fit = props.fit ?? (fill ? "cover" : "contain");
  const decorative = label === undefined || label === "";

  const style: CSSProperties = { backgroundSize: fit };
  if (!fill && width !== undefined && height !== undefined) {
    style.width = width;
    style.maxWidth = "100%";
    style.aspectRatio = `${width} / ${height}`;
  }

  const classes = [
    "protected-image",
    decorative ? "decorative-image" : "",
    fill ? "absolute inset-0" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return decorative
    ? { className: classes, style, "aria-hidden": true }
    : { className: classes, style, role: "img", "aria-label": label };
}
