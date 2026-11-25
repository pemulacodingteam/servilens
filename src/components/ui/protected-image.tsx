import {
  cssUrl,
  protectedImageAttributes,
  type ProtectedImageProps,
} from "./protected-image-shared";

// Gambar publik yang ingin dikurangi kemudahan diambilnya dipasang sebagai
// background-image, bukan <img>, sehingga menu klik kanan tidak menawarkan
// "Open image in new tab" dan gambar tidak bisa di-drag. Ini hanya friksi UI:
// URL tetap terlihat di Network tab. Untuk gambar konten yang perlu diindeks
// Google Images, pakai <img> biasa dengan alt dan draggable="false".
export function ProtectedImage(props: ProtectedImageProps) {
  const attributes = protectedImageAttributes(props);
  return (
    <div
      {...attributes}
      style={{ ...attributes.style, backgroundImage: cssUrl(props.src) }}
    />
  );
}
