import type { ComplaintChannel } from "@/lib/services/complaint";

// Ditinjau dari sumber publik pada tanggal ini. Nomor dan alamat kanal bisa
// berubah, jadi tampilan selalu mengingatkan untuk mengecek situs resminya.
const REVIEWED_ON = "2026-11-28";

export const COMPLAINT_CHANNELS: readonly ComplaintChannel[] = [
  {
    id: "dumas-polri",
    name: "Dumas Presisi Polri",
    operator: "Kepolisian Negara Republik Indonesia",
    summary:
      "Kanal pengaduan masyarakat atas pelayanan dan perilaku anggota Polri, lewat situs atau aplikasi Polisiku (Polri Super App). Melapor online perlu mendaftar akun dengan NIK e-KTP. Pada Oktober 2026 Kakorlantas menegaskan bahwa biaya resmi pelayanan SIM dan SKCK harus disampaikan terbuka dan dibayar lewat mekanisme resmi dengan bukti yang sah.",
    // Domain lama (dumaspresisi.polri.go.id, dengan atau tanpa "www.") sudah
    // tidak ditemukan DNS, padahal masih ditulis di banyak artikel dan situs
    // Polres. Alamat ini dibuka dan dikonfirmasi langsung di browser pada
    // 2026-11-30, bukan dari sumber tertulis. Sumber di bawah masih menyebut
    // domain lama, jadi hanya dipakai untuk keberadaan kanal, aplikasi
    // Polisiku, dan syarat NIK.
    url: "https://dumas.polri.go.id/dumas",
    contacts: [],
    sources: [
      {
        title: "Mekanisme penanganan Dumas",
        publisher: "Polres Tasikmalaya Kota (situs resmi, go.id)",
        kind: "primer",
        url: "https://polres.tasikmalayakota.go.id/sub-pelayanan-publik/mekanisme-penanganan-dumas",
        reviewedOn: REVIEWED_ON,
      },
      {
        title: "Korlantas komitmen cegah pungli lewat transparansi pelayanan",
        publisher: "ANTARA, 16 Oktober 2026",
        kind: "sekunder",
        url: "https://www.antaranews.com/berita/5790577/korlantas-komitmen-cegah-pungli-lewat-transparansi-pelayanan",
        reviewedOn: REVIEWED_ON,
      },
    ],
  },
  {
    id: "halo-dukcapil",
    name: "Halo Dukcapil dan Lapor Kemendagri",
    operator: "Direktorat Jenderal Dukcapil, Kementerian Dalam Negeri",
    summary:
      "Layanan pengaduan resmi Ditjen Dukcapil untuk dokumen kependudukan. Pengaduan lewat kanal ini diverifikasi petugas, jadi siapkan data seperti NIK dan nomor KK.",
    url: "https://kemendagri.lapor.go.id/",
    contacts: [
      { label: "Telepon", value: "1500537", href: "tel:1500537" },
      {
        label: "WhatsApp",
        value: "0811-800-5373",
        href: "https://wa.me/628118005373",
      },
    ],
    sources: [
      {
        title:
          "7 cara cek NIK KTP online terbaru, resmi dari Dukcapil Kemendagri",
        publisher: "Kompas TV, 4 Juli 2024",
        kind: "sekunder",
        url: "https://www.kompas.tv/info-publik/519829/7-cara-cek-nik-ktp-online-terbaru-resmi-dari-dukcapil-kemendagri?page=all",
        reviewedOn: REVIEWED_ON,
      },
      {
        title: "Cara mudah cek NIK online tanpa ke kantor Dukcapil",
        publisher: "Akurat, 30 Juni 2025",
        kind: "sekunder",
        url: "https://www.akurat.co/infotech/1306207778/cara-mudah-cek-nik-online-tanpa-ke-kantor-dukcapil",
        reviewedOn: REVIEWED_ON,
      },
    ],
  },
  {
    id: "sp4n-lapor",
    name: "SP4N-LAPOR!",
    operator: "Kementerian PANRB, Kantor Staf Presiden, dan Ombudsman RI",
    summary:
      "Kanal pengaduan pelayanan publik nasional. Laporan diteruskan ke instansi yang bersangkutan, jadi cocok untuk semua layanan di Servilens.",
    url: "https://www.lapor.go.id/",
    contacts: [],
    sources: [
      {
        title: "KSP: Penyelesaian aduan harus jadi tugas utama birokrasi",
        publisher: "ANTARA",
        kind: "sekunder",
        url: "https://www.antaranews.com/berita/5763308/ksp-penyelesaian-aduan-harus-jadi-tugas-utama-birokrasi",
        reviewedOn: REVIEWED_ON,
      },
      {
        title: "Pengaduan layanan publik melalui LAPOR!",
        publisher: "PPID Institut Teknologi Sepuluh Nopember",
        kind: "sekunder",
        url: "https://www.its.ac.id/ppid/pengaduan-layanan-publik-melalui-lapor/",
        reviewedOn: REVIEWED_ON,
      },
    ],
  },
  {
    id: "ombudsman",
    name: "Ombudsman Republik Indonesia",
    operator: "Lembaga negara pengawas pelayanan publik",
    summary:
      "Mengawasi pelayanan publik, termasuk SIM, SKCK, dan layanan kependudukan. Umumnya kamu perlu sudah menyampaikan keberatan ke instansi yang bersangkutan lebih dulu.",
    url: "https://ombudsman.go.id/",
    contacts: [
      { label: "Call center", value: "137", href: "tel:137" },
      {
        label: "WhatsApp",
        value: "0821 3737 3737",
        href: "https://wa.me/6282137373737",
      },
    ],
    sources: [
      {
        title:
          "Permudah akses aduan masyarakat, Ombudsman siapkan fitur click to call dan modul panggilan video",
        publisher: "Ombudsman RI",
        kind: "primer",
        url: "https://ombudsman.go.id/pers/r/permudah-akses-aduan-masyarakat-ombudsman-siapkan-fitur-click-to-call-dan-modul-panggilan-video",
        reviewedOn: REVIEWED_ON,
      },
      {
        title:
          "Pelayanan publik tidak memadai, segera laporkan ke Ombudsman dengan cara begini",
        publisher: "Pos Kupang Wiki, dimuat di situs Ombudsman RI",
        kind: "sekunder",
        url: "https://ombudsman.go.id/news/download/pwk--pelayanan-publik-tidak-memadai-segera-laporkan-ke-ombudsman-dengan-cara-begini",
        reviewedOn: REVIEWED_ON,
      },
    ],
  },
];

// Kanal untuk tiap layanan, urutannya adalah urutan tampil: kanal instansi
// yang bersangkutan dulu, lalu kanal umum, lalu lembaga pengawas. Dijaga oleh
// complaint.test.ts agar setiap layanan punya kanal dan instansinya cocok.
export const SERVICE_COMPLAINT_CHANNELS: Readonly<
  Record<string, readonly string[]>
> = {
  "perpanjangan-sim": ["dumas-polri", "sp4n-lapor", "ombudsman"],
  skck: ["dumas-polri", "sp4n-lapor", "ombudsman"],
  "kartu-keluarga": ["halo-dukcapil", "sp4n-lapor", "ombudsman"],
  "ktp-el": ["halo-dukcapil", "sp4n-lapor", "ombudsman"],
  "akta-kelahiran": ["halo-dukcapil", "sp4n-lapor", "ombudsman"],
  "surat-pindah": ["halo-dukcapil", "sp4n-lapor", "ombudsman"],
};
