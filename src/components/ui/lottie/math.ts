import type { Keyframe, Prop, Transform, Vec } from "./types";

// Bagian hitungan murni pemutar Lottie, tanpa DOM, supaya bisa diuji di Node.

export type Sampler = {
  animated: boolean;
  at: (frame: number) => Vec;
};

export type Matrix = readonly [number, number, number, number, number, number];

export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

type Easing = (progress: number) => number;

const linear: Easing = (progress) => progress;

// Kurva Bezier kubik seperti cubic-bezier() di CSS. Titik kontrol y boleh di
// luar 0 sampai 1 (dipakai untuk efek membal).
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): Easing {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let step = 0; step < 8; step += 1) {
      const error = sampleX(t) - x;
      if (Math.abs(error) < 1e-6) return sampleY(t);
      const slope = slopeX(t);
      if (Math.abs(slope) < 1e-6) break;
      t -= error / slope;
    }
    let low = 0;
    let high = 1;
    t = x;
    for (let step = 0; step < 32; step += 1) {
      const value = sampleX(t);
      if (Math.abs(value - x) < 1e-6) break;
      if (value < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return sampleY(t);
  };
}

function isKeyframes(k: Prop["k"]): k is readonly Keyframe[] {
  return typeof k !== "number" && k.length > 0 && typeof k[0] === "object";
}

function pick(value: Vec | number, dimension: number): number {
  if (typeof value === "number") return value;
  return value[dimension] ?? value[0] ?? 0;
}

function constant(value: Vec): Sampler {
  return { animated: false, at: () => value };
}

export function compileProp(prop: Prop | undefined, fallback: Vec): Sampler {
  if (prop === undefined) return constant(fallback);
  const { k } = prop;
  if (!isKeyframes(k)) return constant(typeof k === "number" ? [k] : k);
  if (prop.a !== 1) return constant(k[0]?.s ?? fallback);

  const frames = k;
  const easers = frames.slice(0, -1).map((frame) => {
    const dims = frame.s.length;
    return Array.from({ length: dims }, (_, dimension) => {
      if (frame.o === undefined || frame.i === undefined) return linear;
      return cubicBezier(
        pick(frame.o.x, dimension),
        pick(frame.o.y, dimension),
        pick(frame.i.x, dimension),
        pick(frame.i.y, dimension),
      );
    });
  });

  return {
    animated: frames.length > 1,
    at(frame) {
      const first = frames[0];
      const last = frames[frames.length - 1];
      if (first === undefined || last === undefined) return fallback;
      if (frame <= first.t) return first.s;
      if (frame >= last.t) return last.s;

      let index = 0;
      while (
        index < frames.length - 2 &&
        frame >= (frames[index + 1]?.t ?? 0)
      ) {
        index += 1;
      }
      const from = frames[index];
      const to = frames[index + 1];
      if (from === undefined || to === undefined) return last.s;
      if (from.h === 1) return from.s;

      const progress = (frame - from.t) / (to.t - from.t);
      return from.s.map((start, dimension) => {
        const end = to.s[dimension] ?? start;
        const ease = easers[index]?.[dimension] ?? linear;
        return start + (end - start) * ease(progress);
      });
    },
  };
}

// M * N, dengan konvensi matrix(a b c d e f) milik SVG.
export function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

// Geser ke posisi, putar, skala, lalu geser balik sebesar jangkar.
export function localMatrix(
  anchor: Vec,
  position: Vec,
  scale: Vec,
  rotation: number,
): Matrix {
  const radians = (rotation * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const sx = (scale[0] ?? 100) / 100;
  const sy = (scale[1] ?? scale[0] ?? 100) / 100;
  const ax = anchor[0] ?? 0;
  const ay = anchor[1] ?? 0;
  return [
    cos * sx,
    sin * sx,
    -sin * sy,
    cos * sy,
    (position[0] ?? 0) - (cos * sx * ax - sin * sy * ay),
    (position[1] ?? 0) - (sin * sx * ax + cos * sy * ay),
  ];
}

export type CompiledTransform = {
  animated: boolean;
  matrixAt: (frame: number) => Matrix;
  opacityAt: (frame: number) => number;
};

export function compileTransform(ks: Transform): CompiledTransform {
  const anchor = compileProp(ks.a, [0, 0]);
  const position = compileProp(ks.p, [0, 0]);
  const scale = compileProp(ks.s, [100, 100]);
  const rotation = compileProp(ks.r, [0]);
  const opacity = compileProp(ks.o, [100]);
  const animated = [anchor, position, scale, rotation, opacity].some(
    (sampler) => sampler.animated,
  );
  return {
    animated,
    matrixAt: (frame) =>
      localMatrix(
        anchor.at(frame),
        position.at(frame),
        scale.at(frame),
        rotation.at(frame)[0] ?? 0,
      ),
    opacityAt: (frame) =>
      Math.min(1, Math.max(0, (opacity.at(frame)[0] ?? 100) / 100)),
  };
}

export function formatNumber(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

export function matrixToCss(matrix: Matrix): string {
  return `matrix(${matrix.map(formatNumber).join(" ")})`;
}

// Pemangkas garis (trim path) pada bentuk ber-pathLength 1: panjang garis
// terlihat dan geserannya. Panjang nol berarti garis disembunyikan, supaya
// ujung bulat tidak meninggalkan titik.
export function trimToDash(
  startPercent: number,
  endPercent: number,
): { dasharray: string; dashoffset: string; visible: boolean } {
  const start = Math.min(100, Math.max(0, startPercent));
  const end = Math.min(100, Math.max(0, endPercent));
  const length = Math.max(0, end - start) / 100;
  return {
    dasharray: `${formatNumber(length)} 2`,
    dashoffset: formatNumber(-start / 100),
    visible: length > 0.0005,
  };
}
