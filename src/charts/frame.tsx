import type { ReactNode } from "react";
import type { Box, Point } from "../layout";
import { Label, Line, Rect } from "../sketch/primitives";
import type { Tone } from "../theme";

// What every chart shares: an axis description, tick arithmetic, the drawn axes, reference
// lines and the legend. A chart is a part: it takes a box and draws inside it.

export type Axis = {
  min?: number;
  max?: number;
  /** Where to put ticks. Left out, the chart picks round numbers. */
  ticks?: number[];
  /** Words for a tick, in place of its number, keyed by the tick's value. */
  tickLabels?: Record<number, string>;
  /** The axis title. */
  label?: string;
  /** Appended to every number on this axis: "%", "x", " ms". */
  unit?: string;
  /** Decimal places. Left out, as few as the ticks need. */
  digits?: number;
};

/** A horizontal line across the plot at one value: a baseline, a target, another model's score. */
export type Ref = { value: number; label?: string; tone?: Tone; dashed?: boolean };

/** A handwritten remark placed in data coordinates, with an optional pointer to another data point. */
export type Note = { at: [number, number]; text: string | string[]; to?: [number, number]; tone?: Tone; anchor?: "start" | "middle" | "end"; bend?: number };

export type LegendItem = { name: string; tone?: Tone; mark?: "bar" | "line" | "dashed"; hatch?: boolean };

/** Round tick values covering min..max: steps of 1, 2 or 5 times a power of ten. */
export function niceTicks(min: number, max: number, about = 5): number[] {
  const span = max - min || 1;
  const raw = span / about;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => span / s <= about + 1) ?? 10 * pow;
  const out: number[] = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-9; v += step) out.push(Number(v.toPrecision(12)));
  return out;
}

const decimals = (v: number) => {
  const s = String(Number(v.toPrecision(10)));
  const i = s.indexOf(".");
  return i < 0 ? 0 : s.length - i - 1;
};

export function format(v: number, axis: Pick<Axis, "unit" | "digits"> = {}, fallbackDigits?: number): string {
  const d = axis.digits ?? fallbackDigits ?? Math.min(2, decimals(v));
  return `${v.toFixed(d)}${axis.unit ?? ""}`;
}

/** Fill in an axis from the data: limits, ticks, and how many decimals the ticks need. */
export function resolve(axis: Axis | undefined, values: number[], zeroBased: boolean): Required<Pick<Axis, "min" | "max" | "ticks">> & Axis & { tickDigits: number } {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  let min = axis?.min ?? (zeroBased ? Math.min(0, lo) : lo);
  let max = axis?.max ?? hi;
  let ticks = axis?.ticks;
  if (!ticks) {
    ticks = niceTicks(min, max);
    // let the last tick sit at or above the data, so nothing pokes out of the plot
    if (axis?.max === undefined && ticks[ticks.length - 1] < hi) ticks.push(Number((2 * ticks[ticks.length - 1] - ticks[ticks.length - 2]).toPrecision(12)));
    if (axis?.min === undefined && ticks[0] > lo && !zeroBased) ticks.unshift(Number((2 * ticks[0] - ticks[1]).toPrecision(12)));
    if (axis?.max === undefined) max = Math.max(max, ticks[ticks.length - 1]);
    if (axis?.min === undefined) min = Math.min(min, ticks[0]);
  }
  return { ...axis, min, max, ticks, tickDigits: axis?.digits ?? Math.min(3, Math.max(...ticks.map(decimals))) };
}

/** Value to pixel, along one side of the plot. */
export const scale = (min: number, max: number, from: number, to: number) => (v: number) => from + ((v - min) / (max - min || 1)) * (to - from);

/** Roughly how wide a string is set in the label or mono face, for placing things beside text. */
export const textWidth = (s: string, size = 11.5, mono = false) => s.length * size * (mono ? 0.61 : 0.56);

export function YAxis({ plot, axis, y, grid = true }: { plot: Box; axis: ReturnType<typeof resolve>; y: (v: number) => number; grid?: boolean }) {
  return (
    <g>
      {axis.ticks.map((t) => (
        <g key={t}>
          {grid && t !== axis.min && <Line from={{ x: plot.x, y: y(t) }} to={{ x: plot.x + plot.w, y: y(t) }} tone="muted" weight={0.7} opacity={0.28} wobble={0.6} />}
          <Line from={{ x: plot.x - 4, y: y(t) }} to={{ x: plot.x, y: y(t) }} weight={1.1} wobble={0.3} />
          <Label at={{ x: plot.x - 8, y: y(t) + 3.5 }} text={axis.tickLabels?.[t] ?? format(t, axis, axis.tickDigits)} kind="num" tone="muted" anchor="end" />
        </g>
      ))}
      <Line from={{ x: plot.x, y: plot.y - 3 }} to={{ x: plot.x, y: plot.y + plot.h }} weight={1.3} />
      {axis.label && <Label at={{ x: plot.x - 38, y: plot.y + plot.h / 2 }} text={axis.label} tone="muted" anchor="middle" rotate={-90} />}
    </g>
  );
}

export function XAxis({ plot, axis, x }: { plot: Box; axis?: ReturnType<typeof resolve>; x?: (v: number) => number }) {
  const base = plot.y + plot.h;
  return (
    <g>
      <Line from={{ x: plot.x - 3, y: base }} to={{ x: plot.x + plot.w + 3, y: base }} weight={1.3} />
      {axis &&
        x &&
        axis.ticks.map((t) => (
          <g key={t}>
            <Line from={{ x: x(t), y: base }} to={{ x: x(t), y: base + 4 }} weight={1.1} wobble={0.3} />
            <Label at={{ x: x(t), y: base + 17 }} text={axis.tickLabels?.[t] ?? format(t, axis, axis.tickDigits)} kind="num" tone="muted" anchor="middle" />
          </g>
        ))}
      {axis?.label && <Label at={{ x: plot.x + plot.w / 2, y: base + 36 }} text={axis.label} tone="muted" anchor="middle" />}
    </g>
  );
}

/** The line only. Its name and value go in the legend (see refItems), where no bar or line can cover them. */
export function RefLine({ plot, at, item }: { plot: Box; at: number; item: Ref }) {
  return <Line from={{ x: plot.x + 2, y: at }} to={{ x: plot.x + plot.w, y: at }} tone={item.tone ?? "muted"} weight={1.3} dashed={item.dashed ?? true} wobble={0.6} />;
}

export const refItems = (refs: Ref[], unit?: string): LegendItem[] =>
  refs.filter((r) => r.label).map((r) => ({ name: `${r.label}: ${format(r.value, { unit })}`, tone: r.tone ?? "muted", mark: r.dashed === false ? ("line" as const) : ("dashed" as const) }));

/** A row of swatches and names. Returns nothing when there is nothing to tell apart. */
export function Legend({ at, items }: { at: Point; items: LegendItem[] }): ReactNode {
  if (!items.length) return null;
  let x = at.x;
  return (
    <g>
      {items.map((it, i) => {
        const here = x;
        x += 26 + textWidth(it.name) + 18;
        const tone = it.tone ?? "ink";
        return (
          <g key={i}>
            {it.mark === "line" || it.mark === "dashed" ? (
              <Line from={{ x: here, y: at.y - 4 }} to={{ x: here + 18, y: at.y - 4 }} tone={tone} weight={1.8} dashed={it.mark === "dashed"} wobble={0.5} />
            ) : (
              <Rect box={{ x: here + 3, y: at.y - 10, w: 12, h: 11 }} tone={tone} fill="wash" hatch={it.hatch} hatchGap={4} weight={1.1} />
            )}
            <Label at={{ x: here + 24, y: at.y }} text={it.name} tone={tone} />
          </g>
        );
      })}
    </g>
  );
}
