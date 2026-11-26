import type { Metadata } from "next";
import { PageIntro } from "@/components/app/page-intro";
import { Panel } from "@/components/app/panel";

export const metadata: Metadata = {
  title: "Privasi",
  description:
    "Data apa yang disimpan Servilens saat kamu melapor, untuk apa, dan berapa lama.",
};

const BODY = "text-sm leading-relaxed text-app-muted";
const LIST = "flex list-disc flex-col gap-2 pl-5";

export default function PrivacyPage() {
  return (
    <>
      <PageIntro
        eyebrow="Privasi"
        title="Data apa yang kami simpan"
        description="Warga tidak perlu akun dan tidak perlu menyebut nama. Halaman ini menjelaskan apa saja yang tersimpan saat kamu melapor."
      />

      <Panel id="data-laporan" title="Isi laporan">
        <p className={BODY}>Satu laporan hanya memuat:</p>
        <ul className={`${BODY} ${LIST} mt-2`}>
          <li>layanan, kantor, dan keperluan yang kamu pilih,</li>
          <li>biaya yang kamu bayar dan lama prosesnya,</li>
          <li>tanggal kamu mengurus,</li>
          <li>kode acak yang mencegah laporan ganda dari klik dua kali.</li>
        </ul>
        <p className={`${BODY} mt-2`}>
          Tidak ada nama, email, nomor telepon, nama petugas, maupun kolom teks
          bebas. Angka per kantor baru tampil di Indeks bila laporannya sudah
          cukup banyak, supaya satu laporan tidak bisa menentukan nilainya.
        </p>
      </Panel>

      <Panel id="pembatas-laju" title="Batas jumlah laporan">
        <p className={BODY}>
          Untuk mencegah pengiriman massal, jumlah laporan per jaringan
          dibatasi. Yang disimpan hanya kode acak yang dibuat dari alamat IP dan
          tidak bisa dikembalikan menjadi alamat aslinya. Kode itu dihapus
          setelah dua hari.
        </p>
      </Panel>

      <Panel id="anti-spam" title="Pemeriksaan bukan robot">
        <p className={BODY}>
          Form laporan memakai Cloudflare Turnstile untuk memastikan
          pengirimnya manusia, bukan program otomatis. Pemeriksaan ini
          berjalan di browser dan diproses Cloudflare sesuai kebijakan privasi
          mereka.
        </p>
      </Panel>

      <Panel id="cookie" title="Cookie dan pelacakan">
        <p className={BODY}>
          Servilens tidak memasang analitik, iklan, maupun pelacak untuk
          pengunjung. Cookie sesi hanya dipakai di panel pengelola. Karena itu
          tidak ada spanduk persetujuan cookie.
        </p>
      </Panel>

      <Panel id="draf" title="Draf di perangkatmu">
        <p className={BODY}>
          Saat kamu mengisi form laporan, isiannya disimpan sementara di
          penyimpanan di browser perangkatmu supaya tidak hilang bila halaman
          dimuat ulang atau kamu berpindah menu. Isiannya tidak dikirim ke
          server sebelum kamu menekan Kirim laporan.
        </p>
        <ul className={`${BODY} ${LIST} mt-2`}>
          <li>
            hanya berisi pilihan layanan, kantor, keperluan, tanggal, biaya,
            lama proses, dan kode acak,
          </li>
          <li>
            dihapus setelah laporan terkirim, lewat tombol Kosongkan isian, atau
            otomatis setelah tujuh hari.
          </li>
        </ul>
      </Panel>

      <Panel id="pengelola" title="Akun pengelola">
        <p className={BODY}>
          Pengelola masuk dengan email, kata sandi, dan verifikasi dua langkah.
          Tindakan moderasi dicatat dalam riwayat audit agar bisa
          dipertanggungjawabkan.
        </p>
      </Panel>
    </>
  );
}
