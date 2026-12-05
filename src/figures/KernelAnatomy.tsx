"use client";

import { type ReactNode, useState } from "react";
import { Steps, type Step } from "../controls/Steps";
import { box, grid } from "../layout";
import { LaunchGrid, Sm, SmArray, type SmPiece, ThreadBlock, Threads } from "../parts/compute";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Arrow, Label, Line, Rect } from "../sketch/primitives";

const steps: Step[] = [
  {
    label: "Launch",
    note: "A kernel is a function. The code that launches it says how many threads should run it, as a grid of blocks. None of this is hardware: the grid is a to-do list, and the GPU hands its blocks out to SMs as they come free.",
  },
  {
    label: "Block",
    note: "A block is a group of up to 1,024 threads that you ask to be kept together. The whole block runs on one SM, which is what lets its threads share that SM's shared memory. An SM can hold several blocks at once.",
  },
  {
    label: "Warp",
    note: "The SM does not run threads one by one. It runs them in packs of 32 called warps. Each turn, a warp scheduler picks one warp, and all 32 of its threads do the same instruction at the same moment on the cores, each on its own data.",
  },
  {
    label: "Thread",
    note: "A thread is one run of the kernel function. It knows its own position, uses it to pick its piece of the data, and keeps what it is working on in registers of its own, at most 255 of them.",
  },
];

// what each step joins: something you ask for, and the hardware that runs it
const joins = ["handed out to SMs", "runs on one SM", "32 at a time, on the cores", "its values, in registers"];
const focus: (SmPiece[] | undefined)[] = [undefined, undefined, ["scheduler", "cores", "tensor"], ["registers"]];

/**
 * A kernel launch, with what you ask for on the left and the hardware that runs it on the right.
 * Grid, block and thread are yours to define; the warp is the hardware's own grouping.
 */
export function KernelAnatomy({ caption, theme, notes }: { caption?: ReactNode; theme?: FigureProps["theme"]; /** The text under each step, in order, to replace the built-in wording. */ notes?: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const gridBox = box(28, 66, 150, 104);
  const picked = grid(gridBox, 4, 5, 6)[7];
  const block = box(28, 222, 176, 160);
  const thread = box(236, 318, 20, 64);
  const sms = box(404, 66, 288, 104);
  const pickedSm = 71;
  const smCell = { x: sms.x + (sms.w / 22) * ((pickedSm % 22) + 0.5), y: sms.y + (sms.h / 6) * (Math.floor(pickedSm / 22) + 1) };
  const sm = box(404, 222, 288, 160);
  // the active warp is the second of four rows inside the block
  const warpY = block.y + 6 + (block.h - 12) * (1.5 / 4);
  const from = [
    { x: gridBox.x + gridBox.w + 8, y: gridBox.y + gridBox.h / 2 },
    { x: block.x + block.w + 8, y: block.y + 18 },
    { x: block.x + block.w + 8, y: warpY },
    { x: thread.x + thread.w + 8, y: thread.y + 6 },
  ][at];
  const to = [
    { x: sms.x - 10, y: sms.y + sms.h / 2 },
    { x: sm.x - 8, y: sm.y + 18 },
    { x: sm.x - 8, y: warpY },
    { x: sm.x - 8, y: sm.y + 93 },
  ][at];
  return (
    <Figure
      height={410}
      theme={theme}
      caption={caption}
      controls={<Steps steps={steps.map((s, i) => ({ ...s, note: notes?.[i] ?? s.note }))} at={at} onChange={setAt} name="Level of the kernel" />}
      alt={`A kernel launch in two columns. Left, what you ask for: a grid of blocks, one block of threads in warps of 32, and one thread. Right, the hardware that runs it: the GPU's 132 SMs and one SM opened up. Step ${at + 1} of 4, ${steps[at].label}: ${joins[at]}.`}
    >
      <Label at={{ x: 28, y: 30 }} text="What you ask for" kind="title" />
      <Label at={{ x: 404, y: 30 }} text="What runs it" kind="title" />
      <Line from={{ x: 372, y: 20 }} to={{ x: 372, y: 392 }} tone="muted" weight={0.8} dashed opacity={0.5} />

      <LaunchGrid box={gridBox} rows={4} cols={5} detail="of blocks" active={(r, c) => at >= 1 && r === 1 && c === 2} />
      <SmArray box={sms} label="GPU" detail="132 SMs" active={at >= 1 ? (i) => i === pickedSm : undefined} />

      <g opacity={at < 1 ? 0.22 : 1} className="dlv-fade">
        <Line from={{ x: picked.x, y: picked.y + picked.h }} to={{ x: block.x + 2, y: block.y - 20 }} tone="brown" weight={0.9} dashed />
        <Line from={{ x: picked.x + picked.w, y: picked.y + picked.h }} to={{ x: block.x + block.w - 2, y: block.y - 20 }} tone="brown" weight={0.9} dashed />
        <ThreadBlock box={block} detail="≤ 1,024 threads" warps={4} activeWarp={at >= 2 ? 1 : undefined} bold={at === 1} />
        <Line from={{ x: smCell.x - 4, y: smCell.y }} to={{ x: sm.x + 2, y: sm.y - 20 }} tone="brown" weight={0.9} dashed />
        <Line from={{ x: smCell.x + 4, y: smCell.y }} to={{ x: sm.x + sm.w - 2, y: sm.y - 20 }} tone="brown" weight={0.9} dashed />
        <Sm box={sm} label="One SM" detail={at === 2 ? "schedulers and cores" : at === 3 ? "registers" : "shared memory on top"} focus={focus[at]} bold={at === 1} />
      </g>

      <g opacity={at < 2 ? 0.22 : 1} className="dlv-fade">
        <Label at={{ x: block.x + block.w + 10, y: warpY + 18 }} text="a warp = 32 threads" kind="num" tone="brown" opacity={at === 2 ? 1 : 0} />
      </g>

      <g opacity={at < 3 ? 0.22 : 1} className="dlv-fade">
        <Line from={{ x: block.x + 84, y: warpY + 14 }} to={{ x: thread.x + 4, y: thread.y - 5 }} tone="brown" weight={0.9} dashed />
        <Rect box={thread} tone="brown" fill="wash" weight={at === 3 ? 1.8 : 1} />
        <Threads box={box(thread.x + 2, thread.y + 6, 16, 52)} count={1} />
        <Label at={{ x: thread.x + 28, y: thread.y + 34 }} text="Thread" />
        <Label at={{ x: thread.x + 28, y: thread.y + 48 }} text="blockIdx" kind="num" tone="muted" />
        <Label at={{ x: thread.x + 28, y: thread.y + 61 }} text="threadIdx" kind="num" tone="muted" />
      </g>

      <Arrow from={from} to={to} tone="brown" weight={1.8} bend={at === 1 ? -6 : 0} />
      <Label at={{ x: at === 3 ? 326 : at === 0 ? 291 : 300, y: at === 0 ? from.y - 12 : at === 1 ? 212 : at === 2 ? warpY - 11 : 306 }} text={joins[at]} kind="note" tone="brown" anchor="middle" size={13.5} />
    </Figure>
  );
}
