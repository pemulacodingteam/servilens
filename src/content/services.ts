import { ServiceListSchema } from "@/lib/services/schema";

// Ringkasan ketentuan nasional, bukan salinan resmi. Setiap angka dan syarat
// harus dicek ulang ke dokumen aslinya sebelum dipublikasikan sebagai acuan.
// Data divalidasi saat modul dimuat, sehingga data yang salah bentuk
// menggagalkan build dan tidak sampai ke pengunjung.
const REVIEWED_ON = "2026-11-24";

const PP_76_2020_SOURCE = {
  title: "Lampiran PP Nomor 76 Tahun 2020 (tarif PNBP Polri)",
  publisher: "JDIH Kementerian Keuangan",
  kind: "primer",
  url: "https://jdih.kemenkeu.go.id/api/download/4f94fbec-2af5-4cd5-ab44-6c37147b27ec/76TAHUN2020PP.pdf",
  reviewedOn: REVIEWED_ON,
} as const;

// Sumber layanan kependudukan ditinjau pada hari yang berbeda dari katalog awal.
const CIVIL_REGISTRY_REVIEWED_ON = "2026-11-25";

const DISDUKCAPIL_AGENCY =
  "Dinas Kependudukan dan Pencatatan Sipil kabupaten/kota";

const FREE_DOCUMENT_FEE_BASIS =
  "UU 24/2013 Pasal 79A (pengurusan dan penerbitan dokumen kependudukan tidak dipungut biaya)";

const ADMINDUK_LAW_BASIS =
  "Undang-Undang Nomor 24 Tahun 2013 tentang Perubahan atas UU 23 Tahun 2006 tentang Administrasi Kependudukan, Pasal 79A";

const PERPRES_96_2018_BASIS =
  "Peraturan Presiden Nomor 96 Tahun 2018 tentang Persyaratan dan Tata Cara Pendaftaran Penduduk dan Pencatatan Sipil";

const LOCAL_DOCUMENTS_NOTE =
  "Daftar lengkap mengikuti standar pelayanan Disdukcapil setempat dan bisa berbeda antar daerah, termasuk untuk layanan daring.";

const PERPRES_96_2018_SOURCE = {
  title: "Peraturan Presiden Nomor 96 Tahun 2018",
  publisher: "Sekretariat Kabinet",
  kind: "primer",
  url: "https://setkab.go.id/wp-content/uploads/2018/10/Perpres-Nomor-96-Tahun-2018-2.pdf",
  reviewedOn: CIVIL_REGISTRY_REVIEWED_ON,
} as const;

const OMBUDSMAN_FREE_FEE_SOURCE = {
  title: "Mudahnya penduduk mendapat KTP-el (memuat penjelasan Pasal 79A)",
  publisher: "Ombudsman Republik Indonesia",
  kind: "sekunder",
  url: "https://ombudsman.go.id/artikel/r/artikel--mudahnya-penduduk-mendapat-ktp-el",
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
    agency: DISDUKCAPIL_AGENCY,
    summary:
      "Penerbitan KK baru untuk keluarga yang baru terbentuk. Pengurusan dokumen kependudukan tidak dipungut biaya.",
    fees: [
      {
        label: "Penerbitan KK",
        amountIdr: 0,
        basis: FREE_DOCUMENT_FEE_BASIS,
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
    documentsNote: LOCAL_DOCUMENTS_NOTE,
    processing: {
      officialDays: null,
      note: "Tidak ada satu angka nasional yang bisa dikutip. Standar waktu ditetapkan tiap Disdukcapil, dan standar yang ditemukan di beberapa dinas berkisar satu sampai tiga hari kerja. Angkanya akan dilengkapi dari standar pelayanan kantor yang dicakup.",
    },
    legalBasis: [
      ADMINDUK_LAW_BASIS,
      PERPRES_96_2018_BASIS,
      "Peraturan Menteri Dalam Negeri Nomor 108 Tahun 2019 (pelaksanaan Perpres 96/2018)",
    ],
    sources: [
      OMBUDSMAN_FREE_FEE_SOURCE,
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
  {
    slug: "ktp-el",
    name: "KTP Elektronik",
    scope: "KTP-el baru atau pengganti karena rusak atau hilang, bagi WNI",
    agency: DISDUKCAPIL_AGENCY,
    summary:
      "Penerbitan KTP-el baru bagi penduduk yang telah berusia 17 tahun, sudah kawin, atau pernah kawin, dan penggantian karena rusak atau hilang. Pengurusan dokumen kependudukan tidak dipungut biaya.",
    fees: [
      {
        label: "Penerbitan KTP-el",
        amountIdr: 0,
        basis: FREE_DOCUMENT_FEE_BASIS,
      },
    ],
    otherCosts: [],
    documents: [
      {
        label: "Kartu Keluarga (KK)",
        note: "Syarat dasar KTP-el baru dan pengganti (Pasal 15 dan 21 Perpres 96/2018).",
      },
      {
        label: "KTP-el yang rusak",
        note: "Hanya untuk penggantian karena rusak.",
      },
      {
        label: "Surat keterangan hilang dari kepolisian",
        note: "Hanya untuk penggantian karena hilang.",
      },
    ],
    documentsNote: LOCAL_DOCUMENTS_NOTE,
    processing: {
      officialDays: null,
      note: "Tidak ada satu angka nasional yang bisa dikutip. Standar waktu ditetapkan tiap Disdukcapil, dan salah satu standar yang ditinjau menyebut satu hari kerja bila persyaratan lengkap dan blangko tersedia. Angkanya akan dilengkapi dari standar pelayanan kantor yang dicakup.",
    },
    legalBasis: [
      ADMINDUK_LAW_BASIS,
      `${PERPRES_96_2018_BASIS}, Pasal 15 dan Pasal 21`,
    ],
    sources: [
      PERPRES_96_2018_SOURCE,
      OMBUDSMAN_FREE_FEE_SOURCE,
      {
        title: "Standar pelayanan publik 2023, dokumen daerah",
        publisher: "Pemerintah Kabupaten Kendal",
        kind: "primer",
        url: "https://www.dispendukcapil.kendalkab.go.id/assets2/download/STANDAR%20PELAYANAN%20PUBLIK%202023.pdf",
        reviewedOn: CIVIL_REGISTRY_REVIEWED_ON,
      },
    ],
  },
  {
    slug: "akta-kelahiran",
    name: "Akta Kelahiran",
    scope:
      "Kutipan akta kelahiran bagi WNI yang kelahirannya dilaporkan dalam batas waktu",
    agency: DISDUKCAPIL_AGENCY,
    summary:
      "Pencatatan kelahiran dan penerbitan kutipan akta kelahiran anak. Pengurusan dokumen kependudukan tidak dipungut biaya, tetapi pelaporan yang melewati batas waktu bisa dikenai denda administratif yang diatur Peraturan Daerah.",
    fees: [
      {
        label: "Penerbitan akta kelahiran",
        amountIdr: 0,
        basis: FREE_DOCUMENT_FEE_BASIS,
      },
    ],
    otherCosts: [
      {
        label: "Denda administratif keterlambatan pelaporan",
        note: "Hanya bila pelaporan melewati batas waktu. Besarannya diatur Peraturan Daerah dan baru dikenakan setelah teguran lisan dan tertulis (Perpres 96/2018 Pasal 73 dan 76). Bukan tarif penerbitan akta.",
      },
    ],
    documents: [
      {
        label: "Surat keterangan kelahiran",
        note: "Bila tidak ada, bisa diganti surat pernyataan tanggung jawab mutlak yang diketahui dua orang saksi (Pasal 34).",
      },
      {
        label:
          "Buku nikah atau kutipan akta perkawinan, atau bukti lain yang sah",
        note: "Bila tidak ada tetapi KK menunjukkan hubungan suami istri, bisa diganti surat pernyataan tanggung jawab mutlak yang diketahui dua orang saksi (Pasal 34).",
      },
      { label: "Kartu Keluarga (KK)" },
      { label: "KTP-el" },
    ],
    documentsNote:
      "Daftar mengikuti Pasal 33 ayat 1 Perpres 96/2018. Kelengkapan lain, termasuk KTP-el milik siapa yang diminta, mengikuti standar pelayanan Disdukcapil setempat dan bisa berbeda antar daerah.",
    processing: {
      officialDays: null,
      note: "Tidak ada satu angka nasional yang bisa dikutip. Standar waktu ditetapkan tiap Disdukcapil, dan salah satu standar yang ditinjau menyebut paling lama empat hari kerja. Angkanya akan dilengkapi dari standar pelayanan kantor yang dicakup.",
    },
    legalBasis: [
      ADMINDUK_LAW_BASIS,
      `${PERPRES_96_2018_BASIS}, Pasal 33 dan Pasal 34`,
    ],
    sources: [
      PERPRES_96_2018_SOURCE,
      OMBUDSMAN_FREE_FEE_SOURCE,
      {
        title: "Standar pelayanan akta kelahiran, dokumen daerah",
        publisher: "Pemerintah Kabupaten Brebes",
        kind: "primer",
        url: "https://dindukcapil.brebeskab.go.id/do_download/165",
        reviewedOn: CIVIL_REGISTRY_REVIEWED_ON,
      },
    ],
  },
  {
    slug: "surat-pindah",
    name: "Surat Keterangan Pindah",
    scope: "Surat keterangan pindah WNI yang pindah ke kabupaten/kota lain",
    agency: DISDUKCAPIL_AGENCY,
    summary:
      "Surat keterangan pindah diterbitkan di Disdukcapil daerah asal dengan menunjukkan KK, lalu menjadi dasar penerbitan KK dan KTP-el beralamat baru di daerah tujuan. Pengurusan dokumen kependudukan tidak dipungut biaya.",
    fees: [
      {
        label: "Penerbitan surat keterangan pindah",
        amountIdr: 0,
        basis: FREE_DOCUMENT_FEE_BASIS,
      },
    ],
    otherCosts: [],
    documents: [
      {
        label: "Kartu Keluarga (KK)",
        note: "Ditunjukkan di Disdukcapil daerah asal (Pasal 25 ayat 3 Perpres 96/2018).",
      },
    ],
    documentsNote:
      "Perpres hanya menyebut KK. Standar pelayanan setempat bisa meminta dokumen lain, termasuk untuk layanan daring.",
    processing: {
      officialDays: null,
      note: "Tidak ada satu angka nasional yang bisa dikutip. Standar waktu ditetapkan tiap Disdukcapil, dan salah satu standar yang ditinjau menyebut paling lambat 24 jam sejak syarat dinyatakan lengkap. Angkanya akan dilengkapi dari standar pelayanan kantor yang dicakup.",
    },
    legalBasis: [ADMINDUK_LAW_BASIS, `${PERPRES_96_2018_BASIS}, Pasal 25`],
    sources: [
      PERPRES_96_2018_SOURCE,
      OMBUDSMAN_FREE_FEE_SOURCE,
      {
        title: "Standar pelayanan surat keterangan pindah, dokumen daerah",
        publisher: "SIPPN Kementerian PAN-RB",
        kind: "primer",
        url: "https://sippn.menpan.go.id/images/article/temp/5SPSUR~1-20240604112839.PDF",
        reviewedOn: CIVIL_REGISTRY_REVIEWED_ON,
      },
    ],
  },
]);
