// Seeded randomness. Every wobble in a drawing comes from here, so a figure is drawn the same
// way on the server, in the browser, and on every reload.

export type Rng = () => number;

/** mulberry32: small, fast, and good enough to make a line look drawn by hand. */
export function rng(seed: number): Rng {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable seed from numbers and strings (a shape's own geometry, usually). */
export function hash(...parts: (number | string | undefined)[]): number {
  let h = 2166136261;
  for (const p of parts) {
    const s = typeof p === "number" ? p.toFixed(1) : String(p ?? "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= 124;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A value in [-1, 1). */
export const spread = (r: Rng) => r() * 2 - 1;
