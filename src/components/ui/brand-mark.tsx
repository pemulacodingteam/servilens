import { assetUrl } from "@/config/assets";
import { ProtectedImage } from "./protected-image";

// Ikon tanpa tulisan. Nama situs selalu ditulis sebagai teks di sebelahnya,
// jadi gambar ini dekoratif.
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <ProtectedImage
      src={assetUrl("/brand/servilens-mark.webp")}
      width={size}
      height={size}
      className="shrink-0"
    />
  );
}
