import { type Rng, spread } from "./rng";

// Path builders for the drawn look: straight lines that bow a little and overshoot their
// corners, the way a draftsperson's freehand does. The geometry stays true; only the stroke wanders.

const n = (v: number) => v.toFixed(1);

export type LineOptions = {
  /** How far the stroke may wander, as a multiple of the default. 0 gives a ruler line. */
  wobble?: number;
  /** How far the stroke may run past each end, in px. */
  overshoot?: number;
};

export function linePath(x1: number, y1: number, x2: number, y2: number, r: Rng, { wobble = 1, overshoot = 0 }: LineOptions = {}): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  // long lines may bow more than short ones, up to a limit
  const j = wobble * Math.min(1.5, 0.35 + len * 0.005);
  const o1 = overshoot * r();
  const o2 = overshoot * r();
  const ax = x1 - ux * o1 + spread(r) * j * 0.5;
  const ay = y1 - uy * o1 + spread(r) * j * 0.5;
  const bx = x2 + ux * o2 + spread(r) * j * 0.5;
  const by = y2 + uy * o2 + spread(r) * j * 0.5;
  const b1 = spread(r) * j;
  const b2 = spread(r) * j;
  const c1x = x1 + dx * 0.33 - uy * b1;
  const c1y = y1 + dy * 0.33 + ux * b1;
  const c2x = x1 + dx * 0.67 - uy * b2;
  const c2y = y1 + dy * 0.67 + ux * b2;
  return `M${n(ax)} ${n(ay)}C${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(bx)} ${n(by)}`;
}

/** Four separate strokes that cross slightly at the corners. */
export function rectPath(x: number, y: number, w: number, h: number, r: Rng, opts: LineOptions = {}): string {
  const o = { overshoot: Math.min(2.2, Math.min(w, h) * 0.08), ...opts };
  return [
    linePath(x, y, x + w, y, r, o),
    linePath(x + w, y, x + w, y + h, r, o),
    linePath(x + w, y + h, x, y + h, r, o),
    linePath(x, y + h, x, y, r, o),
  ].join("");
}

/** Diagonal hatching that stays inside the rectangle, each stroke drawn on its own. */
export function hatchPath(x: number, y: number, w: number, h: number, r: Rng, gap = 6, wobble = 0.7): string {
  const out: string[] = [];
  const pad = 1.2;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  if (iw <= 0 || ih <= 0) return "";
  for (let c = gap * (0.4 + r() * 0.4); c < iw + ih; c += gap * (0.85 + r() * 0.3)) {
    const sx = x + pad + Math.min(c, iw);
    const sy = y + pad + Math.max(0, c - iw);
    const ex = x + pad + Math.max(0, c - ih);
    const ey = y + pad + Math.min(c, ih);
    out.push(linePath(sx, sy, ex, ey, r, { wobble }));
  }
  return out.join("");
}

/** A thread: a vertical line with a slow wave in it. */
export function threadPath(x: number, y: number, h: number, r: Rng, amp = 1.6): string {
  const waves = Math.max(2, Math.round(h / 9));
  const step = h / waves;
  let d = `M${n(x)} ${n(y)}`;
  for (let i = 0; i < waves; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const a = amp * (0.8 + r() * 0.4) * side;
    d += `q${n(a)} ${n(step / 2)} 0 ${n(step)}`;
  }
  return d;
}

/** A curve from a to b that bends to one side; `bend` is the sideways offset of its middle. */
export function curvePath(x1: number, y1: number, x2: number, y2: number, bend: number, r: Rng, wobble = 1): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const mx = (x1 + x2) / 2 - (dy / len) * bend * 2 + spread(r) * wobble;
  const my = (y1 + y2) / 2 + (dx / len) * bend * 2 + spread(r) * wobble;
  return `M${n(x1)} ${n(y1)}Q${n(mx)} ${n(my)} ${n(x2)} ${n(y2)}`;
}

/** One continuous stroke through several points: each corner is nudged once, each span bows a little. */
export function polyPath(points: [number, number][], r: Rng, wobble = 1): string {
  if (points.length < 2) return "";
  const pts = points.map(([x, y]) => [x + spread(r) * wobble * 0.4, y + spread(r) * wobble * 0.4] as const);
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const j = wobble * Math.min(1.2, 0.2 + len * 0.006);
    const b1 = spread(r) * j;
    const b2 = spread(r) * j;
    d += `C${n(x1 + dx * 0.33 - (dy / len) * b1)} ${n(y1 + dy * 0.33 + (dx / len) * b1)} ${n(x1 + dx * 0.67 - (dy / len) * b2)} ${n(y1 + dy * 0.67 + (dx / len) * b2)} ${n(x2)} ${n(y2)}`;
  }
  return d;
}

/** A circle drawn in one go: not quite round, and the ends overlap a little. */
export function circlePath(cx: number, cy: number, radius: number, r: Rng, wobble = 1): string {
  const steps = 4;
  const start = r() * Math.PI * 2;
  const k = 0.5523 * radius;
  const at = (a: number, rad: number) => [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad] as const;
  const j = () => 1 + spread(r) * 0.07 * wobble;
  let a = start;
  let [px, py] = at(a, radius * j());
  let d = `M${n(px)} ${n(py)}`;
  for (let i = 0; i <= steps; i++) {
    // a fifth arc, shorter, closes the gap past the start
    const sweep = i < steps ? Math.PI / 2 : 0.35;
    const b = a + sweep;
    const [qx, qy] = at(b, radius * j());
    const f = sweep / (Math.PI / 2);
    d += `C${n(px - Math.sin(a) * k * f)} ${n(py + Math.cos(a) * k * f)} ${n(qx + Math.sin(b) * k * f)} ${n(qy - Math.cos(b) * k * f)} ${n(qx)} ${n(qy)}`;
    a = b;
    px = qx;
    py = qy;
  }
  return d;
}
