import {
  IDENTITY,
  compileProp,
  compileTransform,
  formatNumber,
  matrixToCss,
  multiply,
  trimToDash,
  type CompiledTransform,
  type Matrix,
  type Sampler,
} from "./math";
import type { Layer, LottieData, ShapeItem, TextDocument, Vec } from "./types";

export { isLottieData } from "./types";

// Pemutar Lottie ringan khusus bagian format yang dipakai situs (lihat
// types.ts). Dibuat sendiri, bukan lottie-web, karena anggaran kinerja
// beranda melarang pustaka tambahan dan satu pustaka animasi umum lebih besar
// dari seluruh JavaScript halaman. Hasilnya SVG biasa yang digerakkan tiap
// bingkai lewat requestAnimationFrame.

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_FRAME_STEP = 6;
const MAX_PARENT_DEPTH = 8;
const FONT_WEIGHTS: Readonly<Record<string, number>> = {
  Regular: 400,
  Medium: 500,
  SemiBold: 600,
  Bold: 700,
};

export type Player = {
  posterFrame: number;
  goTo: (frame: number) => void;
  play: () => void;
  pause: () => void;
  destroy: () => void;
};

type Update = (frame: number) => void;
type Register = (samplers: readonly Sampler[], update: Update) => void;

function createSvg<K extends keyof SVGElementTagNameMap>(
  name: K,
): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, name);
}

// Menulis atribut hanya bila nilainya berubah, supaya bingkai yang tidak
// mengubah apa pun tidak menyentuh DOM.
function attributeSetter(element: Element, name: string) {
  let last: string | null = null;
  return (value: string) => {
    if (value === last) return;
    last = value;
    element.setAttribute(name, value);
  };
}

function toColor(value: Vec): string {
  const [red = 0, green = 0, blue = 0] = value;
  const channel = (part: number) => Math.round(part * 255);
  return `rgb(${channel(red)} ${channel(green)} ${channel(blue)})`;
}

function bezierPath(shape: {
  c?: boolean;
  v: readonly Vec[];
  i: readonly Vec[];
  o: readonly Vec[];
}): string {
  const { v, i, o } = shape;
  const point = (list: readonly Vec[], index: number, base?: Vec) => {
    const item = list[index] ?? [0, 0];
    return [
      (item[0] ?? 0) + (base?.[0] ?? 0),
      (item[1] ?? 0) + (base?.[1] ?? 0),
    ];
  };
  const first = v[0];
  if (first === undefined) return "";
  const segments = [
    `M${formatNumber(first[0] ?? 0)} ${formatNumber(first[1] ?? 0)}`,
  ];
  const curve = (from: number, to: number) => {
    const start = v[from];
    const end = v[to];
    if (start === undefined || end === undefined) return;
    const c1 = point(o, from, start);
    const c2 = point(i, to, end);
    const numbers = [...c1, ...c2, end[0] ?? 0, end[1] ?? 0];
    segments.push(`C${numbers.map(formatNumber).join(" ")}`);
  };
  for (let index = 1; index < v.length; index += 1) curve(index - 1, index);
  if (shape.c === true && v.length > 1) {
    curve(v.length - 1, 0);
    segments.push("Z");
  }
  return segments.join("");
}

function findItem<T extends ShapeItem["ty"]>(
  items: readonly ShapeItem[],
  type: T,
): Extract<ShapeItem, { ty: T }> | undefined {
  return items.find(
    (item): item is Extract<ShapeItem, { ty: T }> => item.ty === type,
  );
}

type Paint = {
  fill?: Extract<ShapeItem, { ty: "fl" }>;
  stroke?: Extract<ShapeItem, { ty: "st" }>;
  trim?: Extract<ShapeItem, { ty: "tm" }>;
};

const LINE_CAPS = ["butt", "butt", "round", "square"] as const;
const LINE_JOINS = ["miter", "miter", "round", "bevel"] as const;

// Warna, garis, dan pemangkas dipasang ke satu elemen geometri.
function bindPaint(
  element: SVGElement,
  paint: Paint,
  register: Register,
  geometry: readonly Sampler[],
  applyGeometry: Update,
) {
  const { fill, stroke, trim } = paint;
  const fillColor = compileProp(fill?.c, [0, 0, 0]);
  const fillOpacity = compileProp(fill?.o, [100]);
  const strokeColor = compileProp(stroke?.c, [0, 0, 0]);
  const strokeOpacity = compileProp(stroke?.o, [100]);
  const strokeWidth = compileProp(stroke?.w, [1]);
  const trimStart = compileProp(trim?.s, [0]);
  const trimEnd = compileProp(trim?.e, [100]);

  const setFill = attributeSetter(element, "fill");
  const setFillOpacity = attributeSetter(element, "fill-opacity");
  const setStroke = attributeSetter(element, "stroke");
  const setStrokeOpacity = attributeSetter(element, "stroke-opacity");
  const setStrokeWidth = attributeSetter(element, "stroke-width");
  const setDash = attributeSetter(element, "stroke-dasharray");
  const setDashOffset = attributeSetter(element, "stroke-dashoffset");

  if (stroke !== undefined) {
    element.setAttribute(
      "stroke-linecap",
      LINE_CAPS[stroke.lc ?? 2] ?? "round",
    );
    element.setAttribute(
      "stroke-linejoin",
      LINE_JOINS[stroke.lj ?? 2] ?? "round",
    );
  }
  if (trim !== undefined) element.setAttribute("pathLength", "1");

  register(
    [
      ...geometry,
      fillColor,
      fillOpacity,
      strokeColor,
      strokeOpacity,
      strokeWidth,
      trimStart,
      trimEnd,
    ],
    (frame) => {
      applyGeometry(frame);
      setFill(fill === undefined ? "none" : toColor(fillColor.at(frame)));
      if (fill !== undefined) {
        setFillOpacity(formatNumber((fillOpacity.at(frame)[0] ?? 100) / 100));
      }
      if (stroke === undefined) {
        setStroke("none");
        return;
      }
      setStroke(toColor(strokeColor.at(frame)));
      setStrokeWidth(formatNumber(strokeWidth.at(frame)[0] ?? 1));
      const baseOpacity = (strokeOpacity.at(frame)[0] ?? 100) / 100;
      if (trim === undefined) {
        setStrokeOpacity(formatNumber(baseOpacity));
        return;
      }
      const dash = trimToDash(
        trimStart.at(frame)[0] ?? 0,
        trimEnd.at(frame)[0] ?? 100,
      );
      setDash(dash.dasharray);
      setDashOffset(dash.dashoffset);
      setStrokeOpacity(formatNumber(dash.visible ? baseOpacity : 0));
    },
  );
}

function buildGeometry(
  parent: SVGElement,
  item: Extract<ShapeItem, { ty: "rc" | "el" | "sh" }>,
  paint: Paint,
  register: Register,
) {
  if (item.ty === "rc") {
    const element = createSvg("rect");
    const size = compileProp(item.s, [0, 0]);
    const center = compileProp(item.p, [0, 0]);
    const radius = compileProp(item.r, [0]);
    const setX = attributeSetter(element, "x");
    const setY = attributeSetter(element, "y");
    const setWidth = attributeSetter(element, "width");
    const setHeight = attributeSetter(element, "height");
    const setRadius = attributeSetter(element, "rx");
    parent.append(element);
    bindPaint(element, paint, register, [size, center, radius], (frame) => {
      const [width = 0, height = 0] = size.at(frame);
      const [cx = 0, cy = 0] = center.at(frame);
      setX(formatNumber(cx - width / 2));
      setY(formatNumber(cy - height / 2));
      setWidth(formatNumber(width));
      setHeight(formatNumber(height));
      setRadius(formatNumber(radius.at(frame)[0] ?? 0));
    });
    return;
  }

  if (item.ty === "el") {
    const element = createSvg("ellipse");
    const size = compileProp(item.s, [0, 0]);
    const center = compileProp(item.p, [0, 0]);
    const setCx = attributeSetter(element, "cx");
    const setCy = attributeSetter(element, "cy");
    const setRx = attributeSetter(element, "rx");
    const setRy = attributeSetter(element, "ry");
    const setTransform = attributeSetter(element, "transform");
    parent.append(element);
    bindPaint(element, paint, register, [size, center], (frame) => {
      const [width = 0, height = 0] = size.at(frame);
      const [cx = 0, cy = 0] = center.at(frame);
      setCx(formatNumber(cx));
      setCy(formatNumber(cy));
      setRx(formatNumber(width / 2));
      setRy(formatNumber(height / 2));
      // Lottie memulai elips dari atas, SVG dari kanan. Hanya terlihat saat
      // garisnya dipangkas.
      setTransform(`rotate(-90 ${formatNumber(cx)} ${formatNumber(cy)})`);
    });
    return;
  }

  const element = createSvg("path");
  element.setAttribute("d", bezierPath(item.ks.k));
  parent.append(element);
  bindPaint(element, paint, register, [], () => undefined);
}

// Item pertama di daftar Lottie ada di paling atas, jadi digambar paling akhir.
function buildItems(
  parent: SVGElement,
  items: readonly ShapeItem[],
  register: Register,
) {
  const paint: Paint = {
    fill: findItem(items, "fl"),
    stroke: findItem(items, "st"),
    trim: findItem(items, "tm"),
  };
  for (const item of [...items].reverse()) {
    if (item.ty === "gr") buildGroup(parent, item, register);
    else if (item.ty === "rc" || item.ty === "el" || item.ty === "sh") {
      buildGeometry(parent, item, paint, register);
    }
  }
}

function buildGroup(
  parent: SVGElement,
  group: Extract<ShapeItem, { ty: "gr" }>,
  register: Register,
) {
  const element = createSvg("g");
  parent.append(element);
  const tr = findItem(group.it, "tr");
  if (tr !== undefined) {
    const compiled = compileTransform(tr);
    const setTransform = attributeSetter(element, "transform");
    const setOpacity = attributeSetter(element, "opacity");
    register(
      compiled.animated ? [{ animated: true, at: () => [] }] : [],
      (frame) => {
        setTransform(matrixToCss(compiled.matrixAt(frame)));
        setOpacity(formatNumber(compiled.opacityAt(frame)));
      },
    );
  }
  buildItems(element, group.it, register);
}

function buildText(parent: SVGElement, doc: TextDocument, register: Register) {
  const element = createSvg("text");
  const weight = FONT_WEIGHTS[doc.f.split("-").pop() ?? ""] ?? 400;
  element.setAttribute("font-size", formatNumber(doc.s));
  element.setAttribute("font-weight", String(weight));
  element.setAttribute("fill", toColor(doc.fc));
  const anchors = ["start", "end", "middle"] as const;
  element.setAttribute("text-anchor", anchors[doc.j ?? 0] ?? "start");
  if ((doc.tr ?? 0) !== 0) {
    element.setAttribute("letter-spacing", `${(doc.tr ?? 0) / 1000}em`);
  }
  element.textContent = doc.t;
  parent.append(element);
  register([], () => undefined);
}

export function createPlayer(host: HTMLElement, data: LottieData): Player {
  const svg = createSvg("svg");
  svg.setAttribute("viewBox", `0 0 ${data.w} ${data.h}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.style.display = "block";
  svg.style.overflow = "hidden";

  const updates: Update[] = [];
  const register: Register = (samplers, update) => {
    update(data.ip);
    if (samplers.some((sampler) => sampler.animated)) updates.push(update);
  };

  const transforms = new Map<number, CompiledTransform>();
  const layersByIndex = new Map<number, Layer>();
  for (const layer of data.layers) {
    layersByIndex.set(layer.ind, layer);
    transforms.set(layer.ind, compileTransform(layer.ks));
  }

  // Transformasi dunia: transformasi layer dikalikan rantai induknya.
  // Opasitas induk tidak diwariskan, sesuai aturan Lottie.
  const worldMatrix = (layer: Layer, frame: number, depth = 0): Matrix => {
    const own = transforms.get(layer.ind)?.matrixAt(frame) ?? IDENTITY;
    if (layer.parent === undefined || depth >= MAX_PARENT_DEPTH) return own;
    const parent = layersByIndex.get(layer.parent);
    if (parent === undefined) return own;
    return multiply(worldMatrix(parent, frame, depth + 1), own);
  };

  const chainAnimated = (layer: Layer, depth = 0): boolean => {
    if (transforms.get(layer.ind)?.animated === true) return true;
    if (layer.parent === undefined || depth >= MAX_PARENT_DEPTH) return false;
    const parent = layersByIndex.get(layer.parent);
    return parent === undefined ? false : chainAnimated(parent, depth + 1);
  };

  // data.layers berisi layer paling atas lebih dulu, jadi digambar terbalik.
  for (const layer of [...data.layers].reverse()) {
    if (layer.ty === 3) continue;
    const element = createSvg("g");
    svg.append(element);

    const setTransform = attributeSetter(element, "transform");
    const setOpacity = attributeSetter(element, "opacity");
    const setDisplay = attributeSetter(element, "display");
    const opacityOf = transforms.get(layer.ind);
    const moving = chainAnimated(layer);
    const windowed = layer.ip > data.ip || layer.op < data.op;
    const update: Update = (frame) => {
      const visible = frame >= layer.ip && frame < layer.op;
      setDisplay(visible ? "inline" : "none");
      if (!visible) return;
      setTransform(matrixToCss(worldMatrix(layer, frame)));
      setOpacity(formatNumber(opacityOf?.opacityAt(frame) ?? 1));
    };
    update(data.ip);
    if (moving || windowed) updates.push(update);

    if (layer.ty === 4) buildItems(element, layer.shapes, register);
    else {
      const doc = layer.t.d.k[0]?.s;
      if (doc !== undefined) buildText(element, doc, register);
    }
  }

  host.append(svg);

  const span = data.op - data.ip;
  const render = (frame: number) => {
    for (const update of updates) update(frame);
  };
  const posterFrame =
    data.markers?.find((marker) => marker.cm === "poster")?.tm ??
    data.ip + span / 2;

  let frame = data.ip;
  let rafId: number | null = null;
  let lastTime: number | null = null;

  const tick = (time: number) => {
    if (lastTime !== null) {
      const step = Math.min(
        ((time - lastTime) / 1000) * data.fr,
        MAX_FRAME_STEP,
      );
      frame = data.ip + ((frame - data.ip + step) % span);
      render(frame);
    }
    lastTime = time;
    rafId = requestAnimationFrame(tick);
  };

  return {
    posterFrame,
    goTo(target) {
      frame = target;
      render(target);
    },
    play() {
      if (rafId !== null) return;
      lastTime = null;
      rafId = requestAnimationFrame(tick);
    },
    pause() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = null;
    },
    destroy() {
      this.pause();
      svg.remove();
    },
  };
}
