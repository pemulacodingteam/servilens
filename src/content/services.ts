import { ServiceListSchema } from "@/lib/services/schema";

// Ringkasan ketentuan nasional, bukan salinan resmi. Setiap angka dan syarat
// harus dicek ulang ke dokumen aslinya sebelum dipublikasikan sebagai acuan.
// Data divalidasi saat modul dimuat, sehingga data yang salah bentuk
// menggagalkan build dan tidak sampai ke pengunjung.
const REVIEWED_ON = "2026-11-24";

const PP_76_2020_SOURCE = {
  title: "Lampiran PP Nomor 76 Tahun 2020 (tarif PNBP Polri)",
  publisher: "JDIH Sekretariat Kabinet",
  kind: "primer",
  url: "https://jdih.setkab.go.id//puu/buka_puu/176306/Lampiran_PP_Nomor_76_Tahun_2020.pdf",
  reviewedOn: REVIEWED_ON,
} as const;

export const SERVICES = ServiceListSchema.parse([
  {
    slug: "perpanjangan-sim",
    name: "Perpanjangan SIM",
    scope: "SIM A dan SIM C yang masih berlaku",
    agency: "Satpas SIM Polri",
    summary:
      "Perpanjangan dilakukan sebelum masa berlaku SIM habis. SIM yang sudah lewat masa berlaku harus diajukan sebagai SIM baru.",
    validity: "5 tahun sejak diterbitkan",
    fees: [
      {
        label: "SIM A",
        amountIdr: 80000,
        basis: "PP 76/2020, Lampiran angka II (penerbitan perpanjangan SIM)",
      },
      {
        label: "SIM C",
        amountIdr: 75000,
        basis: "PP 76/2020, Lampiran angka II (penerbitan perpanjangan SIM)",
      },
    ],
    otherCosts: [
      {
        label: "Pemeriksaan kesehatan oleh dokter",
        note: "Bukan PNBP. Tarif ditetapkan penyelenggara pemeriksaan dan bisa berbeda antar tempat.",
      },
      {
        label: "Tes psikologi",
        note: "Bukan PNBP. Tarif ditetapkan penyelenggara tes dan bisa berbeda antar tempat.",
      },
    ],
    documents: [
      {
        label: "Formulir pendaftaran SIM atau bukti pendaftaran elektronik",
      },
      { label: "Fotokopi KTP yang masih berlaku" },
      { label: "SIM lama", note: "Bawa aslinya beserta fotokopinya." },
      {
        label: "Surat keterangan sehat dari dokter",
        note: "Berlaku paling lama 14 hari sejak diterbitkan.",
      },
      {
        label: "Surat keterangan lulus tes psikologi",
        note: "Berlaku paling lama enam bulan sejak diterbitkan.",
      },
      { label: "Bukti kepesertaan aktif JKN (BPJS Kesehatan)" },
    ],
    documentsNote:
      "Jumlah fotokopi dan kelengkapan lain mengikuti standar pelayanan Satpas setempat.",
    processing: {
      officialDays: null,
      note: "Belum ada angka nasional yang bisa dikutip untuk layanan ini. Standar waktu ditetapkan tiap Satpas dan akan dilengkapi dari standar pelayanan kantor yang dicakup.",
    },
    legalBasis: [
      "Peraturan Kepolisian Nomor 5 Tahun 2021 tentang Penerbitan dan Penandaan SIM",
      "Peraturan Kepolisian Nomor 2 Tahun 2023 (perubahan atas Perpol 5/2021)",
      "Peraturan Pemerintah Nomor 76 Tahun 2020 tentang Jenis dan Tarif PNBP Polri",
    ],
    sources: [
      PP_76_2020_SOURCE,
      {
        title: "Syarat perpanjang SIM, jangan lupa harus ada ini sekarang",
        publisher: "detikOto",
        kind: "sekunder",
        url: "https://oto.detik.com/berita/d-7924323/syarat-perpanjang-sim-jangan-lupa-harus-ada-ini-sekarang",
        reviewedOn: REVIEWED_ON,
      },
      {
        title: "Perpanjang SIM harus tes lagi, siap-siap keluar duit segini",
        publisher: "detikOto",
        kind: "sekunder",
        url: "https://oto.detik.com/berita/d-7964701/perpanjang-sim-harus-tes-lagi-siap-siap-keluar-duit-segini/amp",
        reviewedOn: REVIEWED_ON,
      },
    ],
  },
  {
    slug: "kartu-keluarga",
    name: "Kartu Keluarga",
    scope: "Penerbitan KK baru karena membentuk keluarga baru",
    agency: "Dinas Kependudukan dan Pencatatan Sipil kabupaten/kota",
    summary:
      "Penerbitan KK baru untuk keluarga yang baru terbentuk. Pengurusan dokumen kependudukan tidak dipungut biaya.",
    fees: [
      {
        label: "Penerbitan KK",
        amountIdr: 0,
        basis:
          "UU 24/2013 Pasal 79A (pengurusan dan penerbitan dokumen kependudukan tidak dipungut biaya)",
      },
    ],
    otherCosts: [],
    documents: [
      { label: "Formulir permohonan KK (F-1.02) yang diisi penduduk" },
      {
        label:
          "Fotokopi buku nikah atau kutipan akta perkawinan, atau kutipan akta perceraian",
      },
    ],
    documentsNote:
      "Daftar lengkap mengikuti standar pelayanan Disdukcapil setempat dan bisa berbeda antar daerah, termasuk untuk layanan daring.",
    processing: {
      officialDays: null,
      note: "Tidak ada satu angka nasional yang bisa dikutip. Standar waktu ditetapkan tiap Disdukcapil, dan standar yang ditemukan di beberapa dinas berkisar satu sampai tiga hari kerja. Angkanya akan dilengkapi dari standar pelayanan kantor yang dicakup.",
    },
    legalBasis: [
      "Undang-Undang Nomor 24 Tahun 2013 tentang Perubahan atas UU 23 Tahun 2006 tentang Administrasi Kependudukan, Pasal 79A",
      "Peraturan Presiden Nomor 96 Tahun 2018 tentang Persyaratan dan Tata Cara Pendaftaran Penduduk dan Pencatatan Sipil",
      "Peraturan Menteri Dalam Negeri Nomor 108 Tahun 2019 (pelaksanaan Perpres 96/2018)",
    ],
    sources: [
      {
        title: "Mudahnya penduduk mendapat KTP-el (memuat penjelasan Pasal 79A)",
        publisher: "Ombudsman Republik Indonesia",
        kind: "sekunder",
        url: "https://ombudsman.go.id/news/download/artikel--mudahnya-penduduk-mendapat-ktp-el",
        reviewedOn: REVIEWED_ON,
      },
      {
        title: "Standar pelayanan penerbitan KK, dokumen daerah",
        publisher: "Pemerintah Kabupaten Banyuwangi",
        kind: "primer",
        url: "https://sipp.banyuwangikab.go.id/storage/layanan-sop/01JZVQKVSPFWM3PF333YY8P7GE.pdf",
        reviewedOn: REVIEWED_ON,
      },
    ],
  },
  {
    slug: "skck",
    name: "SKCK",
    scope: "Penerbitan SKCK baru bagi warga negara Indonesia",
    agency: "Kepolisian Negara Republik Indonesia",
    summary:
      "Surat Keterangan Catatan Kepolisian untuk keperluan administrasi, misalnya melamar kerja. Berlaku enam bulan sejak diterbitkan.",
    validity: "6 bulan sejak diterbitkan",
    fees: [
      {
        label: "Penerbitan SKCK",
        amountIdr: 30000,
        basis: "PP 76/2020, Lampiran (penerbitan SKCK)",
      },
    ],
    otherCosts: [
      {
        label: "Fotokopi dan pas foto",
        note: "Bukan bagian dari tarif resmi dan ditanggung pemohon.",
      },
    ],
    documents: [
      {
        label: "Fotokopi KTP",
        note: "Tunjukkan KTP asli saat mengajukan.",
      },
      { label: "Fotokopi Kartu Keluarga" },
      { label: "Fotokopi akta kelahiran atau surat kenal lahir" },
      {
        label: "Pas foto 4 x 6 berlatar merah",
        note: "Sumber yang ditinjau menyebut lima lembar. Jumlah mengikuti ketentuan kantor.",
      },
      {
        label: "Fotokopi paspor",
        note: "Hanya untuk keperluan ke luar negeri, berlaku paling sedikit enam bulan.",
      },
    ],
    processing: {
      officialDays: null,
      note: "Belum ada angka nasional yang bisa dikutip. Waktu penyelesaian ditetapkan tiap kantor dan akan dilengkapi dari standar pelayanan kantor yang dicakup.",
    },
    legalBasis: [
      "Peraturan Kepolisian Nomor 6 Tahun 2023 tentang Penerbitan SKCK",
      "Peraturan Pemerintah Nomor 76 Tahun 2020 tentang Jenis dan Tarif PNBP Polri",
    ],
    sources: [
      {
        title: "Peraturan Kepolisian Nomor 6 Tahun 2023",
        publisher: "Peraturan BPK",
        kind: "primer",
        url: "https://peraturan.bpk.go.id/Details/294661/perpol-no-6-tahun-2023",
        reviewedOn: REVIEWED_ON,
      },
      PP_76_2020_SOURCE,
      {
        title: "Syarat membuat SKCK",
        publisher: "hukumonline",
        kind: "sekunder",
        url: "https://www.hukumonline.com/klinik/a/syarat-membuat-skck-lt5aa9e043ced26/",
        reviewedOn: REVIEWED_ON,
      },
    ],
  },
]);
