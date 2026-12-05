import type { ReactNode } from "react";
import { type Box, cols, grid, inset, rows } from "../layout";
import { Line, Rect } from "../sketch/primitives";
import { threadPath } from "../sketch/path";
import { hash, rng } from "../sketch/rng";
import { stroke, type Tone } from "../theme";
import { Cells } from "./Cells";
import { Registers, SharedMemory } from "./memory";
import { fade, PartLabel, type PartProps } from "./part";

// What does the work on a GPU: threads, the warps and blocks they come in, and the cores that
// run them. All of it is brown.

/** A row of threads, each a wavy line. `active` picks which are drawn in full. */
export function Threads({ box: b, count = 32, active, tone = "brown", seed }: { box: Box; count?: number; active?: (i: number) => boolean; tone?: Tone; seed?: number }) {
  const r = rng(hash(b.x, b.y, b.w, b.h, count, seed));
  const step = b.w / count;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <path
          key={i}
          className="dlv-s"
          d={threadPath(b.x + step * (i + 0.5), b.y, b.h, r, Math.min(1.6, step * 0.3))}
          stroke={stroke[tone]}
          strokeWidth={1.1}
          opacity={!active || active(i) ? 1 : 0.25}
        />
      ))}
    </g>
  );
}

/** A warp: 32 threads that execute the same instruction together. */
export function Warp({ box: b, label = null, detail, labelAt, faded, bold, seed, threads = 32, active }: PartProps & { threads?: number; active?: (i: number) => boolean }) {
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Rect box={b} tone="brown" fill={bold ? "wash" : "paper"} weight={bold ? 1.8 : 1} seed={seed} />
      <Threads box={inset(b, [Math.min(5, b.w * 0.03), Math.min(4, b.h * 0.18)])} count={threads} active={active} seed={seed} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** A thread block: the warps that share one SM's shared memory. */
export function ThreadBlock({
  box: b,
  label = "Block",
  detail,
  labelAt,
  faded,
  bold,
  seed,
  warps = 4,
  threadsPerWarp = 32,
  activeWarp,
}: PartProps & { warps?: number; threadsPerWarp?: number; activeWarp?: number }) {
  const inner = rows(inset(b, 6), warps, 5);
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Rect box={b} tone="brown" fill="paper" bold={bold} seed={seed} />
      {inner.map((w, i) => (
        <Warp key={i} box={w} threads={threadsPerWarp} bold={activeWarp === i} faded={activeWarp !== undefined && activeWarp !== i} seed={i} />
      ))}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** The grid of blocks one kernel launch creates. */
export function LaunchGrid({
  box: b,
  label = "Grid",
  detail,
  labelAt,
  faded,
  seed,
  rows: r = 4,
  cols: c = 6,
  active,
}: PartProps & { rows?: number; cols?: number; active?: (row: number, col: number) => boolean }) {
  const cells = grid(b, r, c, Math.min(6, b.w / c / 5));
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      {cells.map((cell, i) => {
        const on = active?.(Math.floor(i / c), i % c);
        return <Rect key={i} box={cell} tone="brown" fill={on ? "wash" : "none"} hatch={on} hatchGap={5} weight={on ? 1.8 : 1} seed={hash(seed, i)} />;
      })}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** A tensor core: the unit that does small matrix multiplies, and most of a modern GPU's arithmetic. */
export function TensorCore({ box: b, label = "Tensor core", detail, labelAt = "below", faded, bold, seed }: PartProps) {
  const s = Math.min(b.w, b.h) * 0.2;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Rect box={b} tone="brown" fill="wash" hatch hatchGap={7} bold={bold} seed={seed} />
      <rect x={cx - s * 1.9} y={cy - s * 1.2} width={s * 3.8} height={s * 2.4} fill="var(--dlv-brown-wash)" />
      <Line from={{ x: cx - s, y: cy - s }} to={{ x: cx + s, y: cy + s }} tone="brown" weight={1.8} />
      <Line from={{ x: cx + s, y: cy - s }} to={{ x: cx - s, y: cy + s }} tone="brown" weight={1.8} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** CUDA cores: the general-purpose arithmetic units, one small box each. */
export function CudaCores({ box: b, label = "CUDA cores", detail, labelAt = "below", faded, bold, seed, rows: r = 2, cols: c = 16 }: PartProps & { rows?: number; cols?: number }) {
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="var(--dlv-brown-wash)" />
      <Cells box={b} rows={r} cols={c} tone="brown" weight={bold ? 2 : 1.1} seed={seed} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** A warp scheduler: picks which warp runs next on its part of the SM. */
export function WarpScheduler({ box: b, label = "Warp scheduler", detail, labelAt = "below", faded, bold, seed }: PartProps) {
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Rect box={b} tone="brown" fill="paper" bold={bold} seed={seed} />
      <Threads box={inset(b, [b.w * 0.18, b.h * 0.2])} count={Math.max(3, Math.min(8, Math.round(b.w / 12)))} seed={seed} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

export type SmPiece = "shared" | "registers" | "cores" | "tensor" | "scheduler";

export type SmProps = PartProps & {
  /** Quadrants drawn. Hopper has four, each with its own scheduler, registers, CUDA cores and tensor core. */
  quadrants?: number;
  /** Name the pieces inside. */
  annotate?: boolean;
  /** A size or note for the shared memory, shown when annotated. */
  sharedDetail?: ReactNode;
  /** Fade back everything but these pieces. */
  focus?: SmPiece | SmPiece[];
};

/** A streaming multiprocessor: shared memory on top, and under it the quadrants that run warps. */
export function Sm({ box: b, label = "Streaming multiprocessor", detail, labelAt, faded, bold, seed, quadrants = 4, annotate, sharedDetail, focus }: SmProps) {
  const inner = inset(b, annotate ? [26, 10, 10, 10] : 10);
  const [shared, rest] = rows(inner, [1, 2.6], 12);
  const quads = cols(rest, quadrants, 10);
  const off = (k: SmPiece) => focus !== undefined && !(Array.isArray(focus) ? focus : [focus]).includes(k);
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Rect box={b} tone="ink" fill="paper" bold={bold} seed={seed} />
      <SharedMemory box={shared} label={annotate ? "Shared memory / L1" : null} detail={annotate ? sharedDetail : undefined} labelAt="above" faded={off("shared")} seed={seed} />
      {quads.map((q, i) => {
        // 128 CUDA cores per SM, drawn as 32 to a quadrant
        const [sched, regs, cores, tc] = rows(q, [1, 0.7, 0.7, 1.2], 7);
        return (
          <g key={i}>
            <WarpScheduler box={sched} label={null} faded={off("scheduler")} seed={i} />
            <Registers box={regs} label={null} cols={8} rows={2} faded={off("registers")} seed={i} />
            <CudaCores box={cores} label={null} faded={off("cores")} seed={i} />
            <TensorCore box={tc} label={null} faded={off("tensor")} seed={i} />
          </g>
        );
      })}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** Every SM on the die, as a field of small boxes. `active` picks out some of them. */
export function SmArray({
  box: b,
  label = "Streaming multiprocessors",
  detail,
  labelAt,
  faded,
  seed,
  count = 132,
  cols: c = 22,
  active,
}: PartProps & { count?: number; cols?: number; active?: (i: number) => boolean }) {
  const r = Math.ceil(count / c);
  const gap = Math.min(4, b.w / c / 4);
  const cells = grid(b, r, c, gap).slice(0, count);
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      {cells.map((cell, i) => {
        const on = active?.(i);
        return <Rect key={i} box={cell} tone={on ? "brown" : "ink"} fill={on ? "wash" : "none"} weight={on ? 1.8 : 0.8} opacity={on || !active ? 1 : 0.55} seed={hash(seed, i)} />;
      })}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}
