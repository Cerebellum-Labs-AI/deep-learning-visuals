import { cols, rows } from "../layout";
import { Arrow, Line, Rect } from "../sketch/primitives";
import { Cells, type CellsProps } from "./Cells";
import { fade, PartLabel, type PartProps } from "./part";

// Where data lives on a GPU, from the largest and slowest store to the smallest and fastest.
// All of it is green.

/** High-bandwidth memory: the GPU's main memory, off the die, drawn as its stack of layers. */
export function Hbm({ box: b, label = "HBM", detail, labelAt, faded, bold, seed, layers = 6, hatch = true }: PartProps & { layers?: number; hatch?: boolean }) {
  const slabs = rows(b, layers);
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Rect box={b} tone="green" fill="wash" hatch={hatch} hatchGap={9} bold={bold} seed={seed} />
      {slabs.slice(1).map((s, i) => (
        <Line key={i} from={{ x: b.x, y: s.y }} to={{ x: b.x + b.w, y: s.y }} tone="green" weight={0.9} opacity={0.8} seed={seed} />
      ))}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** The L2 cache, shared by every SM. `halves={2}` draws Hopper's two sections and the crossbar that joins them. */
export function L2Cache({ box: b, label = "L2 cache", detail, labelAt, faded, bold, seed, halves = 1 }: PartProps & { halves?: 1 | 2 }) {
  const gap = halves === 2 ? Math.min(22, b.w * 0.12) : 0;
  const parts = cols(b, halves, gap);
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      {parts.map((p, i) => (
        <Rect key={i} box={p} tone="green" fill="wash" bold={bold} seed={seed} />
      ))}
      {halves === 2 && (
        <Arrow from={{ x: parts[0].x + parts[0].w + 3, y: b.y + b.h / 2 }} to={{ x: parts[1].x - 3, y: b.y + b.h / 2 }} tone="green" weight={1} head="both" />
      )}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

export type MemoryCellsProps = PartProps & Partial<Pick<CellsProps, "rows" | "cols" | "cell" | "plain">>;

/** Shared memory: one SM's scratch space, visible to every thread of a block. */
export function SharedMemory({ box: b, label = "Shared memory", detail, labelAt, faded, bold, seed, rows: r = 2, cols: c = 16, cell, plain }: MemoryCellsProps) {
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="var(--dlv-paper)" />
      <Cells box={b} rows={r} cols={c} tone="green" cell={cell} plain={plain} weight={bold ? 2 : 1.3} seed={seed} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** A register file: the few values a thread keeps within reach of the arithmetic. */
export function Registers({ box: b, label = "Registers", detail, labelAt, faded, bold, seed, rows: r = 1, cols: c = 8, cell, plain }: MemoryCellsProps) {
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="var(--dlv-paper)" />
      <Cells box={b} rows={r} cols={c} tone="green" cell={cell} plain={plain} weight={bold ? 2 : 1.1} seed={seed} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** A plain store with no internal structure, for memory a figure names but does not open up. */
export function Store({ box: b, label, detail, labelAt = "inside", faded, bold, seed, hatch }: PartProps & { hatch?: boolean }) {
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Rect box={b} tone="green" fill="wash" hatch={hatch} bold={bold} seed={seed} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}
