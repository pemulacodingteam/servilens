import { ProtectedImage } from "@/components/ui/protected-image";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assetUrl } from "@/config/assets";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center py-24">
      <Container>
        <ProtectedImage
          src={assetUrl("/brand/servilens-logo.webp")}
          label="Logo Servilens"
          width={200}
          height={144}
          className="mb-8"
        />
        <Eyebrow className="mb-3.5">Kode 404</Eyebrow>
        <h1 className="display-2 mb-4 max-w-[560px]">
          Halaman yang kamu cari tidak ditemukan.
        </h1>
        <p className="mb-6 max-w-[460px] text-base leading-[1.6] text-ink-soft">
          Alamatnya mungkin salah ketik atau layanannya belum tercakup di
          Servilens.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <ButtonLink href="/layanan" variant="black">
            Lihat daftar layanan
          </ButtonLink>
          <ButtonLink href="/" variant="outline">
            Ke beranda
          </ButtonLink>
        </div>
      </Container>
    </main>
  );
}
