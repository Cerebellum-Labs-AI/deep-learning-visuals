"use client";

import { type ReactNode, useState } from "react";
import { Steps, type Step } from "../controls/Steps";
import { box, grid } from "../layout";
import { LaunchGrid, ThreadBlock, Threads, Warp } from "../parts/compute";
import { Registers, SharedMemory } from "../parts/memory";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Label, Line, Rect } from "../sketch/primitives";

const steps: Step[] = [
  { label: "Grid", note: "A kernel is one function. Launching it creates a grid of blocks, and every thread of every block runs that same function, using its own indices to find its share of the data." },
  { label: "Block", note: "A block runs on one SM from start to finish. Its threads, at most 1,024, can all see the block's allocation of that SM's shared memory." },
  { label: "Warp", note: "The SM runs a block 32 threads at a time. The threads of a warp execute the same instruction together, which is why what they read at the same moment matters so much." },
  { label: "Thread", note: "Each thread has registers of its own, at most 255. Values there are right beside the arithmetic and are shared with no one." },
];

/** What a kernel launch is made of: a grid of blocks, a block of warps, a warp of 32 threads. */
export function KernelAnatomy({ caption, theme, notes }: { caption?: ReactNode; theme?: FigureProps["theme"]; /** The text under each step, in order, to replace the built-in wording. */ notes?: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const gridBox = box(28, 64, 168, 132);
  const picked = grid(gridBox, 4, 5, 6)[7];
  const block = box(256, 50, 206, 160);
  const smem = box(256, 250, 206, 34);
  const warp = box(520, 64, 172, 46);
  const thread = box(596, 150, 20, 70);
  const regs = box(530, 250, 152, 22);
  const off = (level: number) => at < level;
  return (
    <Figure
      height={330}
      theme={theme}
      caption={caption}
      controls={<Steps steps={steps.map((s, i) => ({ ...s, note: notes?.[i] ?? s.note }))} at={at} onChange={setAt} name="Level of the kernel" />}
      alt="A kernel launch at four levels. A grid of thread blocks; one block enlarged, holding warps and backed by shared memory; one warp of 32 threads; and one thread with its own registers."
    >
      <LaunchGrid box={gridBox} rows={4} cols={5} detail="of blocks" active={(r, c) => at >= 1 && r === 1 && c === 2} />
      <Label at={{ x: 28, y: 222 }} text="blockIdx" kind="num" tone="muted" />

      <g opacity={off(1) ? 0.25 : 1} className="dlv-fade">
        <Line from={{ x: picked.x + picked.w, y: picked.y }} to={{ x: block.x - 4, y: block.y }} tone="brown" weight={0.9} dashed />
        <Line from={{ x: picked.x + picked.w, y: picked.y + picked.h }} to={{ x: block.x - 4, y: block.y + block.h }} tone="brown" weight={0.9} dashed />
        <ThreadBlock box={block} detail="≤ 1,024 threads" warps={4} activeWarp={at >= 2 ? 1 : undefined} bold={at === 1} />
        <SharedMemory box={smem} labelAt="below" detail="≤ 227 KB per block" bold={at === 1} />
        <Line from={{ x: block.x + block.w / 2, y: block.y + block.h + 6 }} to={{ x: block.x + block.w / 2, y: smem.y - 6 }} tone="green" weight={1.1} />
      </g>

      <g opacity={off(2) ? 0.25 : 1} className="dlv-fade">
        <Line from={{ x: block.x + block.w - 4, y: block.y + 58 }} to={{ x: warp.x - 4, y: warp.y + 4 }} tone="brown" weight={0.9} dashed />
        <Line from={{ x: block.x + block.w - 4, y: block.y + 82 }} to={{ x: warp.x - 4, y: warp.y + warp.h - 4 }} tone="brown" weight={0.9} dashed />
        <Warp box={warp} label="Warp" detail="32 threads" active={at >= 3 ? (i) => i === 14 : undefined} bold={at === 2} />
      </g>

      <g opacity={off(3) ? 0.25 : 1} className="dlv-fade">
        <Line from={{ x: warp.x + 77, y: warp.y + warp.h + 3 }} to={{ x: thread.x + 10, y: thread.y - 6 }} tone="brown" weight={0.9} dashed />
        <Rect box={thread} tone="brown" fill="wash" weight={1} />
        <Threads box={box(thread.x + 2, thread.y + 6, 16, 58)} count={1} />
        <Label at={{ x: thread.x + 30, y: thread.y + 30 }} text="Thread" />
        <Label at={{ x: thread.x + 30, y: thread.y + 44 }} text="threadIdx" kind="num" tone="muted" />
        <Line from={{ x: thread.x + 10, y: thread.y + thread.h + 5 }} to={{ x: thread.x + 10, y: regs.y - 5 }} tone="green" weight={1.1} />
        <Registers box={regs} labelAt="below" detail="≤ 255 per thread" cols={10} cell={(_, c) => (c < 4 ? "green" : undefined)} />
      </g>
    </Figure>
  );
}
