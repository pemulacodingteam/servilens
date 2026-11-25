import { ART } from "@/config/art";
import { LazyProtectedImage } from "./lazy-protected-image";

// Pola titik dan kotak piksel di belakang kartu contoh pada kanvas biru.
// Induknya harus `.blue-canvas` yang diberi `isolate`: tanpa itu, -z-10 membuat
// gambar jatuh di bawah latar gradien kanvas dan tidak terlihat.
export function CanvasBackdrop() {
  return (
    <LazyProtectedImage
      src={ART.patternBlue}
      fill
      fit="cover"
      className="-z-10"
    />
  );
}
