// Boxes and the arithmetic for placing parts next to and inside each other. Every part takes a
// `box`, so composing a figure is splitting one box into several and handing them out.

export type Box = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };
export type Side = "top" | "right" | "bottom" | "left";

export const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

/** Shrink a box. One number for all sides, or [horizontal, vertical], or [top, right, bottom, left]. */
export function inset(b: Box, pad: number | [number, number] | [number, number, number, number]): Box {
  const [t, r, bt, l] = typeof pad === "number" ? [pad, pad, pad, pad] : pad.length === 2 ? [pad[1], pad[0], pad[1], pad[0]] : pad;
  return { x: b.x + l, y: b.y + t, w: Math.max(0, b.w - l - r), h: Math.max(0, b.h - t - bt) };
}

function split(total: number, weights: number[], gap: number): { at: number; size: number }[] {
  const sum = weights.reduce((a, v) => a + v, 0);
  const free = total - gap * (weights.length - 1);
  let at = 0;
  return weights.map((wt) => {
    const size = (free * wt) / sum;
    const part = { at, size };
    at += size + gap;
    return part;
  });
}

/** Split into columns. `parts` is a count for equal columns, or a list of relative widths. */
export function cols(b: Box, parts: number | number[], gap = 0): Box[] {
  const weights = typeof parts === "number" ? Array(parts).fill(1) : parts;
  return split(b.w, weights, gap).map(({ at, size }) => ({ x: b.x + at, y: b.y, w: size, h: b.h }));
}

/** Split into rows. `parts` is a count for equal rows, or a list of relative heights. */
export function rows(b: Box, parts: number | number[], gap = 0): Box[] {
  const weights = typeof parts === "number" ? Array(parts).fill(1) : parts;
  return split(b.h, weights, gap).map(({ at, size }) => ({ x: b.x, y: b.y + at, w: b.w, h: size }));
}

/** A grid of equal cells, row by row. */
export function grid(b: Box, nRows: number, nCols: number, gap = 0): Box[] {
  return rows(b, nRows, gap).flatMap((r) => cols(r, nCols, gap));
}

/** A point on a box's edge; `t` runs 0..1 along that edge (left to right, or top to bottom). */
export function edge(b: Box, side: Side, t = 0.5, out = 0): Point {
  switch (side) {
    case "top":
      return { x: b.x + b.w * t, y: b.y - out };
    case "bottom":
      return { x: b.x + b.w * t, y: b.y + b.h + out };
    case "left":
      return { x: b.x - out, y: b.y + b.h * t };
    case "right":
      return { x: b.x + b.w + out, y: b.y + b.h * t };
  }
}

export const center = (b: Box): Point => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/** The smallest box around several boxes. */
export function around(...bs: Box[]): Box {
  const x = Math.min(...bs.map((b) => b.x));
  const y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y };
}
