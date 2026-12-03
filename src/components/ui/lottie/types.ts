// Bagian format Lottie yang dipakai animasi situs (lihat scripts/build-lottie.mjs).
// Sengaja sempit: hanya layer kosong, bentuk, dan teks, dengan transformasi,
// keyframe, dan pemangkas garis. Berkas di luar bagian ini ditolak.

export type Vec = readonly number[];

export type Handle = { x: Vec | number; y: Vec | number };

export type Keyframe = {
  t: number;
  s: Vec;
  i?: Handle;
  o?: Handle;
  h?: 0 | 1;
};

export type Prop = { a?: 0 | 1; k: number | Vec | readonly Keyframe[] };

export type Transform = {
  a?: Prop;
  p?: Prop;
  s?: Prop;
  r?: Prop;
  o?: Prop;
};

export type BezierShape = {
  c?: boolean;
  v: readonly Vec[];
  i: readonly Vec[];
  o: readonly Vec[];
};

export type ShapeItem =
  | { ty: "gr"; it: readonly ShapeItem[] }
  | { ty: "rc"; s: Prop; p: Prop; r?: Prop }
  | { ty: "el"; s: Prop; p: Prop }
  | { ty: "sh"; ks: { k: BezierShape } }
  | { ty: "fl"; c: Prop; o?: Prop }
  | { ty: "st"; c: Prop; o?: Prop; w: Prop; lc?: number; lj?: number }
  | { ty: "tm"; s: Prop; e: Prop }
  | ({ ty: "tr" } & Transform);

export type TextDocument = {
  s: number;
  f: string;
  t: string;
  j?: number;
  tr?: number;
  fc: Vec;
};

type LayerBase = {
  ind: number;
  parent?: number;
  ip: number;
  op: number;
  ks: Transform;
};

export type Layer =
  | (LayerBase & { ty: 3 })
  | (LayerBase & { ty: 4; shapes: readonly ShapeItem[] })
  | (LayerBase & {
      ty: 5;
      t: { d: { k: readonly { s: TextDocument }[] } };
    });

export type LottieData = {
  fr: number;
  ip: number;
  op: number;
  w: number;
  h: number;
  layers: readonly Layer[];
  markers?: readonly { tm: number; cm: string }[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isLayer(value: unknown): value is Layer {
  if (!isRecord(value)) return false;
  const { ty } = value;
  if (ty !== 3 && ty !== 4 && ty !== 5) return false;
  if (!isFiniteNumber(value.ind) || !isRecord(value.ks)) return false;
  if (!isFiniteNumber(value.ip) || !isFiniteNumber(value.op)) return false;
  if (ty === 4) return Array.isArray(value.shapes);
  if (ty === 5) return isRecord(value.t) && isRecord(value.t.d);
  return true;
}

// Data datang dari berkas statis sendiri, tetapi tetap diperiksa di batas ini
// supaya berkas rusak atau salah versi membuat pemutar mundur ke kartu statis,
// bukan melempar galat di tengah animasi.
export function isLottieData(value: unknown): value is LottieData {
  if (!isRecord(value)) return false;
  const numbers = [value.fr, value.ip, value.op, value.w, value.h];
  if (!numbers.every(isFiniteNumber)) return false;
  if (!isFiniteNumber(value.fr) || value.fr <= 0) return false;
  if (!isFiniteNumber(value.op) || !isFiniteNumber(value.ip)) return false;
  if (value.op <= value.ip) return false;
  return Array.isArray(value.layers) && value.layers.every(isLayer);
}
