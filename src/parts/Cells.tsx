import { type Box, grid } from "../layout";
import { Hatch, Line, Rect } from "../sketch/primitives";
import { stroke, wash, type Tone } from "../theme";

/** How one cell is marked. "wash" is a flat tint, "hatch" is drawn strokes, "solid" is full colour. */
export type CellMark = { tone?: Tone; mark?: "wash" | "hatch" | "solid"; ring?: boolean };

export type CellsProps = {
  box: Box;
  rows: number;
  cols: number;
  tone?: Tone;
  /** Mark some cells. Return nothing to leave a cell empty. */
  cell?: (row: number, col: number) => CellMark | Tone | undefined | false | null;
  /** Leave the grid lines out and draw only the outline and the marked cells. */
  plain?: boolean;
  weight?: number;
  seed?: number;
};

/** A ruled grid: the body of a matrix, a block of memory, a register file. */
export function Cells({ box: b, rows, cols, tone = "ink", cell, plain, weight = 1.3, seed }: CellsProps) {
  const cells = grid(b, rows, cols);
  const cw = b.w / cols;
  const ch = b.h / rows;
  return (
    <g>
      {cell &&
        cells.map((c, i) => {
          const got = cell(Math.floor(i / cols), i % cols);
          if (!got) return null;
          const m: CellMark = typeof got === "string" ? { tone: got } : got;
          const t = m.tone ?? tone;
          const mark = m.mark ?? "wash";
          return (
            <g key={i}>
              {mark === "hatch" ? (
                <Hatch box={c} tone={t} gap={Math.max(3, Math.min(cw, ch) / 3)} seed={seed} />
              ) : (
                <rect x={c.x} y={c.y} width={c.w} height={c.h} fill={mark === "solid" ? stroke[t] : wash[t]} opacity={mark === "solid" ? 0.85 : 1} />
              )}
              {m.ring && <Rect box={c} tone={t} weight={1.5} seed={seed} />}
            </g>
          );
        })}
      {!plain &&
        Array.from({ length: cols - 1 }, (_, i) => (
          <Line key={`c${i}`} from={{ x: b.x + cw * (i + 1), y: b.y }} to={{ x: b.x + cw * (i + 1), y: b.y + b.h }} tone={tone} weight={0.7} opacity={0.45} wobble={0.6} seed={seed} />
        ))}
      {!plain &&
        Array.from({ length: rows - 1 }, (_, i) => (
          <Line key={`r${i}`} from={{ x: b.x, y: b.y + ch * (i + 1) }} to={{ x: b.x + b.w, y: b.y + ch * (i + 1) }} tone={tone} weight={0.7} opacity={0.45} wobble={0.6} seed={seed} />
        ))}
      <Rect box={b} tone={tone} weight={weight} seed={seed} />
    </g>
  );
}
