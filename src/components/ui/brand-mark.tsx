import Image from "next/image";

// Ikon tanpa tulisan. Nama situs selalu ditulis sebagai teks di sebelahnya,
// jadi gambar ini dekoratif.
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <Image
      src="/brand/servilens-mark.webp"
      alt=""
      width={size}
      height={size}
      unoptimized
      aria-hidden="true"
      className="shrink-0"
    />
  );
}
