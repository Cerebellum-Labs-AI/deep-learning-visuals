import type { Box } from "../layout";
import { Label, type LabelKind, Line } from "../sketch/primitives";
import { type Tone, wash } from "../theme";

export type Column = {
  head: string | string[];
  /** Relative width. Columns share the table's width in these proportions. */
  width?: number;
  align?: "start" | "middle" | "end";
  /** The voice the cells are set in: "label" for names, "num" for numbers. */
  kind?: LabelKind;
};

export type Cell = string | string[];

export type TableProps = {
  box: Box;
  columns: Column[];
  rows: Cell[][];
  /** Rows to pick out, by index, and the tone to do it in. */
  highlight?: number[];
  tone?: Tone;
};

const lines = (c: Cell) => (Array.isArray(c) ? c.length : 1);
const LINE = 15;
const PAD = 11;

const headHeight = (columns: Column[]) => Math.max(...columns.map((c) => lines(c.head))) * LINE + PAD;
const rowHeight = (row: Cell[]) => Math.max(...row.map(lines)) * LINE + PAD;

/** How tall a table of these rows draws, so a figure can make room for it. */
export const tableHeight = (columns: Column[], rows: Cell[][]) => headHeight(columns) + rows.reduce((h, r) => h + rowHeight(r), 0) + 4;

/** A ruled table. Text does not wrap: give a cell several lines as an array. */
export function Table({ box: b, columns, rows, highlight = [], tone = "green" }: TableProps) {
  const total = columns.reduce((s, c) => s + (c.width ?? 1), 0);
  let cx = b.x;
  const xs = columns.map((c) => {
    const w = (b.w * (c.width ?? 1)) / total;
    const col = { x: cx, w };
    cx += w;
    return col;
  });
  const at = (i: number) => {
    const a = columns[i].align ?? "start";
    return { x: a === "start" ? xs[i].x + 6 : a === "end" ? xs[i].x + xs[i].w - 8 : xs[i].x + xs[i].w / 2, anchor: a };
  };
  const hh = headHeight(columns);
  let y = b.y + hh;
  return (
    <g>
      {columns.map((c, i) => (
        <Label key={i} at={{ x: at(i).x, y: b.y + LINE - 1 + (hh - PAD - lines(c.head) * LINE) }} text={c.head} tone="muted" anchor={at(i).anchor} />
      ))}
      <Line from={{ x: b.x, y: b.y + hh - 3 }} to={{ x: b.x + b.w, y: b.y + hh - 3 }} weight={1.5} />
      {rows.map((row, r) => {
        const top = y;
        const h = rowHeight(row);
        y += h;
        const on = highlight.includes(r);
        return (
          <g key={r}>
            {on && <rect x={b.x} y={top - 1} width={b.w} height={h - 2} fill={wash[tone]} />}
            {row.map((cell, i) => (
              <Label key={i} at={{ x: at(i).x, y: top + LINE + 1 }} text={cell} kind={columns[i].kind ?? (i === 0 ? "label" : "num")} size={columns[i].kind === "num" || (i > 0 && !columns[i].kind) ? 11.5 : 12.5} tone={on ? tone : "ink"} anchor={at(i).anchor} />
            ))}
            <Line from={{ x: b.x, y: top + h - 3 }} to={{ x: b.x + b.w, y: top + h - 3 }} tone="muted" weight={0.8} opacity={r === rows.length - 1 ? 0.9 : 0.4} wobble={0.6} />
          </g>
        );
      })}
    </g>
  );
}
