"use client";

import { type ReactNode, useState } from "react";
import { Steps, type Step } from "../controls/Steps";
import { box, edge } from "../layout";
import { Threads } from "../parts/compute";
import { Flow, Matrix } from "../parts/data";
import { Hbm, Registers, SharedMemory } from "../parts/memory";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Hatch, Label, Rect } from "../sketch/primitives";

// Loads per element of C, in units of K (the length of the dot product), as counted in
// Simon Boehm's "How to Optimize a CUDA Matmul Kernel". The first row is every operand from HBM.
const loads = [
  { global: 2, shared: 0, g: "2K", s: "0", results: 1 },
  { global: 1 / 16, shared: 2, g: "K/16", s: "2K", results: 1 },
  { global: 1 / 32, shared: 9 / 8, g: "K/32", s: "9K/8", results: 8 },
  { global: 1 / 64, shared: 1 / 4, g: "K/64", s: "K/4", results: 64 },
];

const steps: Step[] = [
  { label: "From HBM", note: "Every thread computes one element of C and loads every operand from HBM itself: two loads per multiply, K multiplies per element." },
  { label: "Shared-memory tile", note: "The block copies a tile of A and a tile of B into shared memory once, and all its threads work from that copy. Trips to HBM drop 32 times; the loads move to shared memory, which is far faster." },
  { label: "8 results per thread", note: "Each thread now computes a column of eight elements, reusing each value of B it loads eight times. Fewer loads per element, and the running sums stay in registers." },
  { label: "8 × 8 per thread", note: "Each thread computes an 8 × 8 patch. It loads eight values of A and eight of B into registers and gets 64 products from them. Most of the work now happens without touching memory at all." },
];

/** A matrix multiply moving its data closer to the arithmetic, one step at a time. */
export function MatmulTiling({ caption, theme, notes }: { caption?: ReactNode; theme?: FigureProps["theme"]; /** The text under each step, in order, to replace the built-in wording. */ notes?: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const now = loads[at];
  const hbm = box(28, 50, 204, 150);
  const a = box(46, 90, 80, 80);
  const b = box(134, 90, 80, 80);
  const smem = box(326, 104, 134, 78);
  const regs = box(520, 62, 172, 22);
  const thread = box(520, 106, 22, 94);
  const c = box(566, 106, 96, 96);
  const tiled = at >= 1;
  // the tile of A is a block of rows and a few columns; the tile of B is the matching block
  const tileA = (r: number, col: number) => r >= 2 && r < 4 && col >= 4 && col < 6;
  const tileB = (r: number, col: number) => r >= 4 && r < 6 && col >= 2 && col < 4;
  const mine = (r: number, col: number) => (at <= 1 ? r === 5 && col === 5 : at === 2 ? col === 5 : true) && r < 8 && col < 8;
  const barX = 150;
  const unit = 250; // px per K
  const bar = (y: number, value: number, text: string, name: string, hatch: boolean) => {
    const w = Math.max(value * unit, value ? 2 : 0);
    return (
      <g>
        <Label at={{ x: barX - 14, y: y + 13 }} text={name} anchor="end" />
        {w > 0 && <rect x={barX} y={y} width={w} height={18} fill="var(--dlv-green-wash)" />}
        {w > 8 && hatch && <Hatch box={box(barX, y, w, 18)} gap={6} />}
        {w > 0 && <Rect box={box(barX, y, w, 18)} tone="green" weight={1.2} />}
        <Label at={{ x: barX + w + 10, y: y + 13 }} text={text} kind="num" />
      </g>
    );
  };
  return (
    <Figure
      height={336}
      theme={theme}
      caption={caption}
      controls={<Steps steps={steps.map((s, i) => ({ ...s, note: notes?.[i] ?? s.note }))} at={at} onChange={setAt} name="Optimization" />}
      alt={`Matrix multiply, step ${at + 1} of 4: ${steps[at].label}. Loads per element of C: ${now.g} from HBM and ${now.s} from shared memory. Each thread computes ${now.results} element${now.results > 1 ? "s" : ""}.`}
    >
      <Hbm box={hbm} detail="A, B, C" layers={1} hatch={false} />
      <Matrix box={a} label="A" rows={8} cols={8} cell={(r, col) => (tiled && tileA(r, col) ? { tone: "green", mark: "hatch" } : undefined)} />
      <Matrix box={b} label="B" rows={8} cols={8} cell={(r, col) => (tiled && tileB(r, col) ? { tone: "green", mark: "hatch" } : undefined)} />

      <SharedMemory
        box={smem}
        detail={tiled ? "tiles" : "unused"}
        rows={4}
        cols={8}
        faded={!tiled}
        bold={at === 1}
        cell={(r) => (tiled ? { tone: "green", mark: r < 2 ? "hatch" : "wash" } : undefined)}
      />

      <Registers box={regs} detail="one thread's" cols={12} bold={at >= 2} cell={(_, col) => (col < [1, 1, 3, 8][at] ? "green" : undefined)} />
      <Rect box={thread} tone="brown" fill="wash" weight={1} />
      <Threads box={box(thread.x + 3, thread.y + 7, 16, 80)} count={1} />
      <Matrix box={c} label="C tile" labelAt="below" detail={`${now.results} per thread`} rows={8} cols={8} cell={(r, col) => (mine(r, col) ? { tone: "brown", mark: at === 3 ? "wash" : "hatch" } : undefined)} />

      {tiled ? (
        <g>
          <Flow from={edge(hbm, "right", 0.5, 8)} to={edge(smem, "left", 0.5, 8)} speed="slow" weight={1.4} label="once per tile" labelOffset={{ x: 0, y: 20 }} />
          <Flow from={edge(smem, "right", 0.3, 8)} to={{ x: regs.x - 8, y: regs.y + regs.h / 2 + 4 }} speed="fast" weight={at === 1 ? 3 : at === 2 ? 2.2 : 1.4} />
        </g>
      ) : (
        <Flow from={edge(hbm, "right", 0.1, 8)} to={{ x: regs.x - 8, y: regs.y + regs.h / 2 }} speed="slow" weight={3} label="every operand, every time" labelOffset={{ x: 0, y: -14 }} />
      )}

      <Label at={{ x: 28, y: 258 }} text="Loads per element of C" kind="title" />
      <Label at={{ x: 692, y: 258 }} text="K = length of the dot product" kind="num" tone="muted" anchor="end" />
      {bar(272, now.global, now.g, "from HBM", true)}
      {bar(300, now.shared, now.s, "from shared", false)}
    </Figure>
  );
}
