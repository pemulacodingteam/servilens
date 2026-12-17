import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Membuat animasi Lottie beranda: tiga untuk bagian "Cara kerja" dan dua
// varian pemindai biaya untuk kartu di hero (baris sejajar dan baris bertumpuk).
//
// Jalankan manual: node scripts/build-lottie.mjs
// Efek samping: menulis ulang lima berkas di public/lottie. Tidak memakai
// jaringan dan tidak mengubah berkas lain.
//
// Mengapa dibuat dari skrip, bukan digambar di editor: warna, ukuran, dan
// waktu gerak mengikuti token situs (globals.css), jadi perubahan tampilan
// cukup di sini lalu jalankan ulang. Berkasnya tetap JSON Lottie biasa dan bisa
// dibuka di pratinjau Lottie. Teks memakai font situs (Plus Jakarta Sans) dan
// hanya tampil di pemutar bawaan situs, bukan di pratinjau luar.
//
// Aturan gerak: semua properti beranimasi kembali ke nilai awalnya sebelum
// bingkai terakhir, supaya putaran ulang mulus tanpa lompatan.

const FPS = 30;
const FRAMES = 180;
const WIDTH = 340;
const HEIGHT = 260;

// Pemindai biaya di hero. Digambar 1:1 piksel CSS dan berpatokan pada tepi
// kanan daftar: lebar 480 sama dengan atau lebih besar dari daftar mana pun
// (maksimal 478), sisa di kiri dipangkas oleh induknya. Sorotan baris
// sengaja dilebihkan jauh ke kiri dan kanan tanpa garis tepi, sehingga
// pas selebar baris berapa pun. Angka di sini harus sama dengan
// src/config/hero-scan.ts (dijaga tes).
const HERO = { width: 480, rows: 6, rowGap: 8 };
const heroHeight = (rowHeight) =>
  HERO.rows * rowHeight + (HERO.rows - 1) * HERO.rowGap;
const OUT_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "lottie",
);

// Token dari src/app/globals.css.
const COLOR = {
  white: "#ffffff",
  paper: "#fafafa",
  lineCard: "#e4e4e7",
  lineFaint: "#f1f1f4",
  ink: "#09090b",
  inkDeep: "#18181b",
  inkSubtle: "#52525b",
  inkFaint: "#62626b",
  blue: "#2563eb",
  blueDeep: "#1d4ed8",
  blueBright: "#60a5fa",
  blueTint: "#dbeafe",
  blueWash: "#f8fbff",
  shadow: "#0f172a",
};

const EASE = {
  linear: [0, 0, 1, 1],
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
  pop: [0.34, 1.56, 0.64, 1],
};

const FONT_FAMILY = "Plus Jakarta Sans";
const CHECK = [
  [-3.2, 0.2],
  [-0.9, 2.6],
  [3.4, -2.6],
];

function rgb(hex) {
  return [1, 3, 5].map((start) =>
    Number((parseInt(hex.slice(start, start + 2), 16) / 255).toFixed(4)),
  );
}

const staticProp = (k) => ({ a: 0, k });
const asProp = (value) =>
  value !== null && typeof value === "object" && "k" in value
    ? value
    : staticProp(value);

function handles(name, dims) {
  const [x1, y1, x2, y2] = EASE[name];
  const repeat = (value) => Array.from({ length: dims }, () => value);
  return {
    o: { x: repeat(x1), y: repeat(y1) },
    i: { x: repeat(x2), y: repeat(y2) },
  };
}

// points: [[frame, nilai, easing?]]. Easing berlaku untuk segmen yang dimulai
// di titik itu. Bingkai 0 dan 180 diisi otomatis dengan nilai awal.
function anim(points) {
  const steps = points.map(([t, value, ease = "out"]) => ({
    t,
    value: Array.isArray(value) ? value : [value],
    ease,
  }));
  const first = steps[0];
  const last = steps[steps.length - 1];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(first.value, last.value)) {
    throw new Error(`Putaran tidak menutup: ${JSON.stringify(points)}`);
  }
  if (first.t > 0) steps.unshift({ ...first, t: 0, ease: "linear" });
  if (last.t < FRAMES) steps.push({ ...first, t: FRAMES });
  const dims = first.value.length;
  const keys = steps.map((step, index) => {
    const base = { t: step.t, s: step.value };
    if (index === steps.length - 1) return base;
    return { ...base, ...handles(step.ease, dims) };
  });
  return { a: 1, k: keys };
}

const vec3 = ([x, y]) => [x, y, 0];
const scale3 = ([x, y]) => [x, y, 100];

function transform({
  a = [0, 0],
  p = [0, 0],
  s = [100, 100],
  r = 0,
  o = 100,
} = {}) {
  const pad = (value, z) =>
    Array.isArray(value) ? [value[0], value[1], z] : value;
  return {
    a: asProp(pad(a, 0)),
    p: asProp(pad(p, 0)),
    s: asProp(pad(s, 100)),
    r: asProp(r),
    o: asProp(o),
  };
}

function groupTransform() {
  const ks = transform();
  return { ty: "tr", ...ks };
}

const fillItem = (hex, opacity = 100) => ({
  ty: "fl",
  c: staticProp([...rgb(hex), 1]),
  o: staticProp(opacity),
  r: 1,
});

const strokeItem = (hex, width, opacity = 100) => ({
  ty: "st",
  c: staticProp([...rgb(hex), 1]),
  o: staticProp(opacity),
  w: staticProp(width),
  lc: 2,
  lj: 2,
});

const trimItem = (end) => ({
  ty: "tm",
  s: staticProp(0),
  e: asProp(end),
  o: staticProp(0),
  m: 1,
});

const rect = (w, h, r = 0, at = [0, 0]) => ({
  ty: "rc",
  d: 1,
  s: staticProp([w, h]),
  p: staticProp(at),
  r: staticProp(r),
});

const ellipse = (w, h) => ({
  ty: "el",
  d: 1,
  s: staticProp([w, h]),
  p: staticProp([0, 0]),
});

function poly(points, closed = false) {
  const zeros = points.map(() => [0, 0]);
  return {
    ty: "sh",
    ks: staticProp({ c: closed, v: points, i: zeros, o: zeros }),
  };
}

// Urutan di dalam grup: bentuk, pemangkas, garis, isian, transformasi.
function leaf(geometry, { fill, stroke, trim } = {}) {
  const items = [...geometry];
  if (trim) items.push(trim);
  if (stroke) items.push(stroke);
  if (fill) items.push(fill);
  items.push(groupTransform());
  return { ty: "gr", nm: "Grup", it: items };
}

function createScene(name, posterFrame, size = { w: WIDTH, h: HEIGHT }) {
  const layers = [];
  const weights = new Set();

  const add = (spec) => {
    const ind = layers.length + 1;
    layers.push({
      ddd: 0,
      ind,
      ip: 0,
      op: FRAMES,
      st: 0,
      sr: 1,
      ao: 0,
      bm: 0,
      ...spec,
    });
    return ind;
  };

  const build = () => ({
    v: "5.7.4",
    fr: FPS,
    ip: 0,
    op: FRAMES,
    w: size.w,
    h: size.h,
    nm: name,
    ddd: 0,
    assets: [],
    fonts: {
      list: [...weights].map((weight) => ({
        fName: `PlusJakartaSans-${weight}`,
        fFamily: FONT_FAMILY,
        fStyle: weight,
        ascent: 75,
      })),
    },
    layers: [...layers].reverse(),
    markers: [{ tm: posterFrame, cm: "poster", dr: 0 }],
  });

  return { add, build, weights };
}

// Posisi layer: titik jangkar di kanvas, ditambah geseran bila beranimasi.
// Geseran berupa angka (vertikal saja) atau pasangan [x, y].
function position([x, y], motion) {
  if (!motion) return [x, y];
  return anim(
    motion.map(([t, d, ease]) => {
      const [dx, dy] = Array.isArray(d) ? d : [0, d];
      return [t, vec3([x + dx, y + dy]), ease];
    }),
  );
}

// Semua layer digerakkan ikut layer kosong yang mengambang pelan.
function addFloat(scene) {
  return scene.add({
    ty: 3,
    nm: "Mengambang",
    ks: transform({
      p: anim([
        [0, vec3([0, 0]), "inOut"],
        [90, vec3([0, -3]), "inOut"],
        [180, vec3([0, 0])],
      ]),
    }),
  });
}

function shapeLayer(scene, parent, name, groups, { at, dy, scale, opacity }) {
  return scene.add({
    ty: 4,
    nm: name,
    parent,
    ks: transform({
      p: position(at, dy),
      s: scale ? anim(scale.map(([t, v, e]) => [t, scale3(v), e])) : [100, 100],
      o: opacity ? anim(opacity) : 100,
    }),
    shapes: groups,
  });
}

function textLayer(scene, parent, name, text, options) {
  const {
    at,
    size = 11,
    weight = "Medium",
    color = COLOR.inkDeep,
    align = 0,
    track = 0,
    dy,
    opacity,
    scale,
    center,
  } = options;
  scene.weights.add(weight);
  // Skala di sekitar pusat tombol: titik asal teks digeser relatif ke pusat.
  const anchor = center ? [center[0] - at[0], center[1] - at[1]] : [0, 0];
  const place = center ? center : at;
  return scene.add({
    ty: 5,
    nm: name,
    parent,
    ks: transform({
      a: anchor,
      p: position(place, dy),
      s: scale ? anim(scale.map(([t, v, e]) => [t, scale3(v), e])) : [100, 100],
      o: opacity ? anim(opacity) : 100,
    }),
    t: {
      d: {
        k: [
          {
            t: 0,
            s: {
              s: size,
              f: `PlusJakartaSans-${weight}`,
              t: text,
              j: align,
              tr: track,
              lh: Math.round(size * 1.3),
              ls: 0,
              fc: rgb(color),
            },
          },
        ],
      },
      p: {},
      m: { g: 1, a: staticProp([0, 0]) },
      a: [],
    },
  });
}

// Bagian dari tombol: skala di sekitar pusat tombol, jadi jangkar digeser
// relatif ke titik asal bentuknya.
function partLayer(scene, parent, name, groups, options) {
  const { pos, center, opacity, scale } = options;
  return scene.add({
    ty: 4,
    nm: name,
    parent,
    ks: transform({
      a: [center[0] - pos[0], center[1] - pos[1]],
      p: center,
      s: scale ? anim(scale.map(([t, v, e]) => [t, scale3(v), e])) : [100, 100],
      o: opacity ? anim(opacity) : 100,
    }),
    shapes: groups,
  });
}

function addCard(scene, parent, { title, badge, badgeColor = COLOR.inkFaint }) {
  const shadow = [];
  for (let step = 1; step <= 6; step += 1) {
    shadow.push(
      leaf(
        [rect(300 + step * 5, 232 + step * 5, 6 + step * 2, [0, 8 + step * 3])],
        {
          fill: fillItem(COLOR.shadow, 3.4),
        },
      ),
    );
  }
  shapeLayer(scene, parent, "Bayangan kartu", shadow, { at: [170, 130] });
  shapeLayer(
    scene,
    parent,
    "Kartu",
    [leaf([rect(300, 232, 6)], { fill: fillItem(COLOR.white) })],
    { at: [170, 130] },
  );
  textLayer(scene, parent, "Judul kartu", title, {
    at: [38, 40],
    size: 10,
    weight: "SemiBold",
    color: COLOR.inkFaint,
    track: 80,
  });
  textLayer(scene, parent, "Label kartu", badge, {
    at: [302, 40],
    size: 10,
    weight: "SemiBold",
    color: badgeColor,
    align: 1,
    track: 80,
  });
  shapeLayer(
    scene,
    parent,
    "Garis kepala",
    [leaf([rect(264, 1)], { fill: fillItem(COLOR.lineFaint) })],
    { at: [170, 52.5] },
  );
}

// Satu baris daftar: kotak biru muda, lencana centang, dan tulisan. Muncul
// dari bawah, centangnya digambar, lalu memudar di akhir putaran.
function addCheckRow(scene, parent, { label, cy, start, end }) {
  const fade = [
    [start, 0],
    [start + 14, 100],
    [end, 100],
    [end + 12, 0],
  ];
  const lift = [
    [start, 8],
    [start + 14, 0],
    [end + 12, 0],
    [end + 13, 8],
  ];
  const pop = [
    [start + 10, [0, 0], "pop"],
    [start + 22, [100, 100]],
    [end + 12, [100, 100]],
    [end + 13, [0, 0]],
  ];
  shapeLayer(
    scene,
    parent,
    `Baris ${label}`,
    [
      leaf([rect(264, cy.h, 4)], {
        fill: fillItem(COLOR.blueWash),
        stroke: strokeItem(COLOR.blueTint, 1),
      }),
    ],
    { at: [170, cy.y], dy: lift, opacity: fade },
  );
  shapeLayer(
    scene,
    parent,
    `Lencana ${label}`,
    [leaf([ellipse(14, 14)], { fill: fillItem(COLOR.blueTint) })],
    { at: [54, cy.y], dy: lift, opacity: fade, scale: pop },
  );
  shapeLayer(
    scene,
    parent,
    `Centang ${label}`,
    [
      leaf([poly(CHECK)], {
        stroke: strokeItem(COLOR.blueDeep, 2),
        trim: trimItem(
          anim([
            [start + 16, 0],
            [start + 28, 100],
            [end + 12, 100],
            [end + 13, 0],
          ]),
        ),
      }),
    ],
    { at: [54, cy.y], dy: lift, opacity: fade, scale: pop },
  );
  textLayer(scene, parent, `Teks ${label}`, label, {
    at: [70, cy.y + 4],
    size: 11,
    weight: "Medium",
    color: COLOR.inkDeep,
    dy: lift,
    opacity: [
      [start + 8, 0],
      [start + 20, 100],
      [end, 100],
      [end + 12, 0],
    ],
  });
}

// Langkah 1: halaman layanan menampilkan empat hal satu per satu.
function buildServiceScene() {
  const scene = createScene("Halaman layanan", 110);
  const parent = addFloat(scene);
  addCard(scene, parent, {
    title: "ISI HALAMAN LAYANAN",
    badge: "PER LAYANAN",
  });
  const labels = [
    "Dokumen persyaratan",
    "Biaya resmi",
    "Perkiraan waktu",
    "Sumber aturan dan tanggalnya",
  ];
  labels.forEach((label, index) => {
    addCheckRow(scene, parent, {
      label,
      cy: { y: 79 + index * 38, h: 30 },
      start: 14 + index * 18,
      end: 146 + index * 5,
    });
  });
  const footerFade = [
    [92, 0],
    [104, 100],
    [150, 100],
    [160, 0],
  ];
  const footerLift = [
    [92, 5],
    [104, 0],
    [160, 0],
    [161, 5],
  ];
  shapeLayer(
    scene,
    parent,
    "Ikon sumber",
    [
      leaf([rect(10, 12, 1.5)], {
        fill: fillItem(COLOR.blueTint),
        stroke: strokeItem(COLOR.blueDeep, 1.2),
      }),
      leaf(
        [
          poly([
            [-2, -1.5],
            [2, -1.5],
          ]),
          poly([
            [-2, 1.5],
            [2, 1.5],
          ]),
        ],
        { stroke: strokeItem(COLOR.blueDeep, 1) },
      ),
    ],
    { at: [43, 229], dy: footerLift, opacity: footerFade },
  );
  textLayer(scene, parent, "Teks sumber", "Dengan sumber dan tanggal tinjau", {
    at: [54, 233],
    size: 10.5,
    weight: "Medium",
    color: COLOR.inkFaint,
    dy: footerLift,
    opacity: footerFade,
  });
  return scene.build();
}

// Langkah 2: tiga isian terisi, lalu pelapor menekan Kirim.
function buildReportScene() {
  const scene = createScene("Form laporan", 86);
  const parent = addFloat(scene);
  addCard(scene, parent, { title: "ISI FORM LAPORAN", badge: "TANPA AKUN" });

  const fields = [
    { caption: "Biaya yang benar-benar dibayar", width: 104 },
    { caption: "Lama proses", width: 58 },
    { caption: "Kantor tempat mengurus", width: 128 },
  ];
  fields.forEach((field, index) => {
    const base = 70 + index * 42;
    const cy = base + 17;
    const ts = 14 + index * 22;
    const tag = index + 1;
    textLayer(scene, parent, `Judul isian ${tag}`, field.caption, {
      at: [38, base],
      size: 10.5,
      weight: "Medium",
      color: COLOR.inkFaint,
    });
    shapeLayer(
      scene,
      parent,
      `Kotak isian ${tag}`,
      [
        leaf([rect(264, 24, 4)], {
          fill: fillItem(COLOR.paper),
          stroke: strokeItem(COLOR.lineCard, 1),
        }),
      ],
      { at: [170, cy] },
    );
    shapeLayer(
      scene,
      parent,
      `Fokus isian ${tag}`,
      [leaf([rect(266, 26, 5)], { stroke: strokeItem(COLOR.blue, 1.5) })],
      {
        at: [170, cy],
        opacity: [
          [ts, 0],
          [ts + 5, 100],
          [ts + 22, 100],
          [ts + 28, 0],
        ],
      },
    );
    shapeLayer(
      scene,
      parent,
      `Isi ketikan ${tag}`,
      [
        leaf([rect(field.width, 6, 3, [field.width / 2, 0])], {
          fill: fillItem(COLOR.inkSubtle),
        }),
      ],
      {
        at: [48, cy],
        scale: [
          [ts + 6, [0, 100], "linear"],
          [ts + 20, [100, 100]],
          [158, [100, 100]],
          [159, [0, 100]],
        ],
        opacity: [
          [150, 100],
          [158, 0],
          [160, 100],
        ],
      },
    );
    shapeLayer(
      scene,
      parent,
      `Kursor ketik ${tag}`,
      [leaf([rect(1.5, 13)], { fill: fillItem(COLOR.blue) })],
      {
        at: [48, cy],
        dy: [
          [ts + 6, [0, 0], "linear"],
          [ts + 20, [field.width, 0]],
          [ts + 21, [0, 0]],
        ],
        opacity: [
          [ts + 5, 0],
          [ts + 6, 100],
          [ts + 20, 100],
          [ts + 21, 0],
        ],
      },
    );
    const done = [
      [ts + 22, [0, 0], "pop"],
      [ts + 32, [100, 100]],
      [150, [100, 100]],
      [156, [0, 0]],
    ];
    shapeLayer(
      scene,
      parent,
      `Lencana terisi ${tag}`,
      [leaf([ellipse(13, 13)], { fill: fillItem(COLOR.blueTint) })],
      { at: [288, cy], scale: done },
    );
    shapeLayer(
      scene,
      parent,
      `Centang terisi ${tag}`,
      [
        leaf([poly(CHECK.map(([x, y]) => [x * 0.85, y * 0.85]))], {
          stroke: strokeItem(COLOR.blueDeep, 1.8),
          trim: trimItem(
            anim([
              [ts + 24, 0],
              [ts + 34, 100],
              [150, 100],
              [151, 0],
            ]),
          ),
        }),
      ],
      { at: [288, cy], scale: done },
    );
  });

  // Tombol Kirim: ditekan pada bingkai 108 sampai 118, lalu berubah biru.
  const center = [170, 214];
  const press = [
    [108, [100, 100]],
    [111, [97, 94]],
    [118, [100, 100]],
  ];
  const labelFade = [
    [108, 100],
    [114, 0],
    [154, 0],
    [162, 100],
  ];
  partLayer(
    scene,
    parent,
    "Tombol kirim",
    [leaf([rect(264, 30, 4)], { fill: fillItem(COLOR.ink) })],
    { pos: center, center, scale: press },
  );
  partLayer(
    scene,
    parent,
    "Tombol terkirim",
    [leaf([rect(264, 30, 4)], { fill: fillItem(COLOR.blue) })],
    {
      pos: center,
      center,
      scale: press,
      opacity: [
        [110, 0],
        [118, 100],
        [150, 100],
        [158, 0],
      ],
    },
  );
  textLayer(scene, parent, "Teks kirim", "KIRIM LAPORAN", {
    at: [52, 217.5],
    center,
    size: 10,
    weight: "SemiBold",
    color: COLOR.white,
    track: 50,
    scale: press,
    opacity: labelFade,
  });
  partLayer(
    scene,
    parent,
    "Panah kirim",
    [
      leaf(
        [
          poly([
            [-5, 0],
            [5, 0],
          ]),
          poly([
            [1.5, -3.5],
            [5, 0],
            [1.5, 3.5],
          ]),
        ],
        { stroke: strokeItem(COLOR.white, 1.8) },
      ),
    ],
    { pos: [286, 214], center, scale: press, opacity: labelFade },
  );
  const successFade = [
    [114, 0],
    [122, 100],
    [150, 100],
    [156, 0],
  ];
  partLayer(
    scene,
    parent,
    "Centang terkirim",
    [
      leaf([poly(CHECK.map(([x, y]) => [x * 1.4, y * 1.4]))], {
        stroke: strokeItem(COLOR.white, 2.2),
        trim: trimItem(
          anim([
            [116, 0],
            [128, 100],
            [150, 100],
            [151, 0],
          ]),
        ),
      }),
    ],
    { pos: [106, 214], center, scale: press, opacity: successFade },
  );
  textLayer(scene, parent, "Teks terkirim", "LAPORAN TERKIRIM", {
    at: [122, 217.5],
    center,
    size: 10,
    weight: "SemiBold",
    color: COLOR.white,
    track: 50,
    scale: press,
    opacity: successFade,
  });
  shapeLayer(
    scene,
    parent,
    "Riak tombol",
    [leaf([rect(264, 30, 4)], { stroke: strokeItem(COLOR.blueBright, 2) })],
    {
      at: [170, 214],
      scale: [
        [110, [100, 100], "out"],
        [132, [112, 150]],
        [133, [100, 100]],
      ],
      opacity: [
        [110, 0],
        [111, 90],
        [132, 0],
      ],
    },
  );

  // Penunjuk muncul dari kanan bawah, menekan tombol, lalu pergi.
  const home = [318, 246];
  const target = [262, 224];
  shapeLayer(
    scene,
    parent,
    "Penunjuk",
    [
      leaf(
        [
          poly(
            [
              [0, 0],
              [0, 15],
              [4, 11.6],
              [6.8, 17.6],
              [9.2, 16.5],
              [6.5, 10.6],
              [11.5, 10.6],
            ],
            true,
          ),
        ],
        { fill: fillItem(COLOR.white), stroke: strokeItem(COLOR.ink, 1.2) },
      ),
    ],
    {
      at: home,
      dy: [
        [90, [0, 0]],
        [104, [target[0] - home[0], target[1] - home[1]]],
        [126, [target[0] - home[0], target[1] - home[1]], "inOut"],
        [140, [0, 0]],
      ],
      scale: [
        [107, [100, 100]],
        [111, [84, 84]],
        [117, [100, 100]],
      ],
      opacity: [
        [89, 0],
        [94, 100],
        [134, 100],
        [140, 0],
      ],
    },
  );
  return scene.build();
}

// Langkah 3: laporan terkumpul, tiga syarat terpenuhi, indeks tampil.
function buildIndexScene() {
  const scene = createScene("Indeks Kejernihan", 132);
  const parent = addFloat(scene);
  addCard(scene, parent, {
    title: "SYARAT INDEKS",
    badge: "MINIMAL 5 LAPORAN",
    badgeColor: COLOR.blueDeep,
  });

  textLayer(scene, parent, "Judul laporan masuk", "Laporan masuk", {
    at: [38, 70],
    size: 11,
    weight: "Medium",
    color: COLOR.inkFaint,
  });
  const dotX = (index) => 214 + index * 20;
  shapeLayer(
    scene,
    parent,
    "Titik kosong",
    [0, 1, 2, 3, 4].map((index) =>
      leaf([{ ...ellipse(12, 12), p: staticProp([dotX(index) - 170, 0]) }], {
        fill: fillItem(COLOR.lineCard),
      }),
    ),
    { at: [170, 66] },
  );
  for (let index = 0; index < 5; index += 1) {
    const start = 14 + index * 8;
    shapeLayer(
      scene,
      parent,
      `Titik terisi ${index + 1}`,
      [leaf([ellipse(12, 12)], { fill: fillItem(COLOR.blue) })],
      {
        at: [dotX(index), 66],
        scale: [
          [start, [0, 0], "pop"],
          [start + 10, [100, 100]],
          [156, [100, 100]],
          [162, [0, 0]],
        ],
      },
    );
  }

  const rules = [
    "Dihitung per kantor dan layanan",
    "Lolos pemeriksaan bukan robot",
    "Skor = persen bayar sesuai tarif",
  ];
  rules.forEach((label, index) => {
    addCheckRow(scene, parent, {
      label,
      cy: { y: 102 + index * 34, h: 28 },
      start: 62 + index * 16,
      end: 146 + index * 5,
    });
  });

  const center = [170, 214];
  const pop = [
    [112, [0, 0], "pop"],
    [124, [100, 100]],
    [150, [100, 100]],
    [158, [0, 0]],
  ];
  partLayer(
    scene,
    parent,
    "Lencana indeks",
    [leaf([rect(176, 28, 14)], { fill: fillItem(COLOR.blue) })],
    { pos: center, center, scale: pop },
  );
  partLayer(
    scene,
    parent,
    "Centang indeks",
    [
      leaf([poly(CHECK.map(([x, y]) => [x * 1.3, y * 1.3]))], {
        stroke: strokeItem(COLOR.white, 2.2),
        trim: trimItem(
          anim([
            [116, 0],
            [128, 100],
            [150, 100],
            [151, 0],
          ]),
        ),
      }),
    ],
    { pos: [118, 214], center, scale: pop },
  );
  textLayer(scene, parent, "Teks indeks", "INDEKS TAMPIL", {
    at: [136, 217.5],
    center,
    size: 10,
    weight: "SemiBold",
    color: COLOR.white,
    track: 60,
    scale: pop,
    opacity: [
      [118, 0],
      [126, 100],
      [150, 100],
      [156, 0],
    ],
  });
  return scene.build();
}

// Pemindai biaya: lensa turun melewati tiap baris kartu hero. Baris yang
// diperiksa disorot, lalu kotak periksa kosongnya berganti centang biru. Posisi
// vertikal mengikuti baris asli (tinggi dan jarak tetap, tergantung varian).
// Secara mendatar hanya tepi kanan yang dipakai (kotak periksa dan lensa), dan
// sorotan baris melebar melewati kedua tepi lalu dipangkas induknya.
function buildHeroScanScene(name, rowHeight) {
  const { width, rows, rowGap } = HERO;
  const height = heroHeight(rowHeight);
  const scene = createScene(name, 4, { w: width, h: height });
  const BAND_WIDTH = 2400;
  const pitch = rowHeight + rowGap;
  const rowY = (index) => index * pitch + rowHeight / 2;

  // Jadwal per baris (30 fps): tiba, bertahan 12 bingkai, lalu pindah 9 bingkai.
  const FIRST = 20;
  const STEP = 21;
  const MOVE = 9;
  const FADE_IN = [8, 18];
  const FADE_OUT = [146, 158];
  const arrive = (index) => FIRST + index * STEP;

  const sweep = (lag = 0) => {
    const points = [[0, rowY(0), "inOut"]];
    for (let index = 1; index < rows; index += 1) {
      points.push([arrive(index) - MOVE + lag, rowY(index - 1), "inOut"]);
      points.push([arrive(index) + lag, rowY(index), "inOut"]);
    }
    // Kembali ke baris pertama saat sudah tak terlihat.
    points.push([FADE_OUT[1] + lag, rowY(rows - 1), "linear"]);
    points.push([FADE_OUT[1] + 1 + lag, rowY(0)]);
    return points;
  };
  const fadeWindow = (lag = 0) => [
    [FADE_IN[0] + lag, 0],
    [FADE_IN[1] + lag, 100],
    [FADE_OUT[0] + lag, 100],
    [FADE_OUT[1] + lag, 0],
  ];
  const bandTransform = (lag) =>
    transform({
      p: anim(sweep(lag).map(([t, y, e]) => [t, vec3([width / 2, y]), e])),
      o: anim(fadeWindow(lag)),
    });

  // Jejak samar di belakang sorotan, supaya geraknya mengalir.
  scene.add({
    ty: 4,
    nm: "Jejak sorotan",
    ks: bandTransform(5),
    shapes: [
      leaf([rect(BAND_WIDTH, rowHeight)], {
        fill: fillItem(COLOR.blue, 6),
      }),
    ],
  });
  scene.add({
    ty: 4,
    nm: "Sorotan baris",
    ks: bandTransform(0),
    shapes: [
      leaf([rect(BAND_WIDTH, rowHeight)], {
        fill: fillItem(COLOR.blue, 11),
      }),
    ],
  });

  // Kotak periksa (24 px, rata kanan di dalam baris) berganti centang biru.
  const arrowX = width - 1 - 12 - 12; // garis tepi, padding, setengah kotak
  for (let index = 0; index < rows; index += 1) {
    const start = arrive(index) + 3;
    const scale = [
      [start, [0, 0], "pop"],
      [start + 11, [100, 100], "inOut"],
      [148, [100, 100], "inOut"],
      [157, [0, 0]],
    ];
    shapeLayer(
      scene,
      undefined,
      `Lencana baris ${index + 1}`,
      [leaf([rect(24, 24, 4)], { fill: fillItem(COLOR.blue) })],
      { at: [arrowX, rowY(index)], scale },
    );
    shapeLayer(
      scene,
      undefined,
      `Centang baris ${index + 1}`,
      [
        leaf([poly(CHECK.map(([x, y]) => [x * 1.35, y * 1.35]))], {
          stroke: strokeItem(COLOR.white, 2.2),
          trim: trimItem(
            anim([
              [start + 5, 0],
              [start + 14, 100],
              [157, 100],
              [158, 0],
            ]),
          ),
        }),
      ],
      { at: [arrowX, rowY(index)], scale },
    );
  }

  // Lensa: cincin dan gagang, miring sedikit tiap kali berhenti di satu baris.
  const lensX = width - 70;
  const lensPosition = anim(
    sweep(0).map(([t, y, e]) => [t, vec3([lensX, y - 4]), e]),
  );
  const wiggle = [[0, 0, "inOut"]];
  for (let index = 0; index < rows; index += 1) {
    wiggle.push([arrive(index), 0, "inOut"]);
    wiggle.push([arrive(index) + 6, -9, "inOut"]);
    wiggle.push([arrive(index) + 12, 0, "inOut"]);
  }
  wiggle.push([FADE_OUT[1], 0, "linear"]);
  scene.add({
    ty: 4,
    nm: "Lensa",
    ks: transform({
      p: lensPosition,
      r: anim(wiggle),
      o: anim(fadeWindow()),
    }),
    shapes: [
      leaf(
        [
          poly([
            [9.6, 9.6],
            [18.5, 18.5],
          ]),
        ],
        { stroke: strokeItem(COLOR.inkDeep, 3.4) },
      ),
      leaf(
        [
          poly([
            [-7, -1.5],
            [-5.4, -4.8],
            [-2.6, -6.9],
          ]),
        ],
        { stroke: strokeItem(COLOR.white, 1.6, 85) },
      ),
      leaf([ellipse(26, 26)], {
        stroke: strokeItem(COLOR.blueDeep, 2.4),
        fill: fillItem(COLOR.blueBright, 14),
      }),
    ],
  });
  return scene.build();
}

const SCENES = [
  ["halaman-layanan.json", buildServiceScene],
  ["form-laporan.json", buildReportScene],
  ["indeks-kejernihan.json", buildIndexScene],
  ["pemindai-biaya.json", () => buildHeroScanScene("Pemindai biaya", 60)],
  [
    "pemindai-biaya-hp.json",
    () => buildHeroScanScene("Pemindai biaya bertumpuk", 72),
  ],
];

const round = (_key, value) =>
  typeof value === "number" ? Math.round(value * 1000) / 1000 : value;

mkdirSync(OUT_DIR, { recursive: true });
for (const [file, build] of SCENES) {
  const json = JSON.stringify(build(), round);
  writeFileSync(join(OUT_DIR, file), `${json}\n`);
  console.log(`${file}: ${(json.length / 1024).toFixed(1)} KB`);
}
console.log(
  "Isi berkas berubah? Naikkan ASSET_VERSION di src/config/assets.ts, kalau tidak peramban masih memakai berkas lama dari cache setahun.",
);
