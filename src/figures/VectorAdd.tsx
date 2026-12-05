"use client";

import { type ReactNode, useState } from "react";
import { Steps, type Step } from "../controls/Steps";
import { box } from "../layout";
import { Threads } from "../parts/compute";
import { Flow, Matrix } from "../parts/data";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Arrow, Code, Label, Rect } from "../sketch/primitives";

const N = 16; // elements in each array
const PER_BLOCK = 4; // threads in a block; real launches use hundreds
const BLOCKS = N / PER_BLOCK;
const BLOCK = 2; // the thread the figure follows: thread 1 of block 2
const THREAD = 1;
const MINE = BLOCK * PER_BLOCK + THREAD;

const steps: Step[] = [
  {
    label: "The request",
    note: "Your program wants c = a + b, for two arrays of 16 numbers that are already in the GPU's memory. The CPU does not do the adding. It launches a kernel and asks for 16 threads to run it: 4 blocks of 4. (Real launches use far bigger numbers; these are small so they fit in the picture.)",
  },
  {
    label: "The kernel",
    note: "The kernel is the whole job written for one thread: work out which element is mine, add that one pair, store the result. All 16 threads run exactly these lines. The only thing that differs between them is their position.",
  },
  {
    label: "One thread",
    note: "Take thread 1 of block 2. Its position gives i = 2 × 4 + 1 = 9, so it loads a[9] and b[9] from HBM into its registers, a core adds them, and it writes the result to c[9]. It never looks at any other element.",
  },
  {
    label: "All of them",
    note: "All 16 threads do this at the same time, each on its own element, so c is filled in one go. Each block was handed to an SM to run. Arrays a million long change nothing in the kernel: you just ask for more blocks.",
  },
];

/** The simplest kernel there is, c = a + b, followed from the line of code that asks for it to the threads that do it. */
export function VectorAdd({ caption, theme, notes }: { caption?: ReactNode; theme?: FigureProps["theme"]; /** The text under each step, in order, to replace the built-in wording. */ notes?: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const x0 = 312;
  const cell = 23.5;
  const w = cell * N;
  const a = box(x0, 58, w, 18);
  const b = box(x0, 88, w, 18);
  const c = box(x0, 296, w, 18);
  const blockBox = (k: number) => box(x0 + k * PER_BLOCK * cell + 3, 150, PER_BLOCK * cell - 6, 96);
  const col = (i: number) => x0 + (i + 0.5) * cell;
  const one = at === 2;
  const all = at === 3;
  const input = (_: number, i: number) => ({ tone: "green", mark: all || (one && i === MINE) ? "solid" : "wash" }) as const;
  const output = (_: number, i: number) => (all || (one && i === MINE) ? ({ tone: "green", mark: "solid" } as const) : undefined);
  const running = (i: number) => all || (one && i === MINE);
  return (
    <Figure
      height={348}
      theme={theme}
      caption={caption}
      controls={<Steps steps={steps.map((s, i) => ({ ...s, note: notes?.[i] ?? s.note }))} at={at} onChange={setAt} name="Adding two arrays" />}
      alt={`Adding two arrays of 16 numbers on a GPU, step ${at + 1} of 4: ${steps[at].label}. The CPU launches a kernel as 4 blocks of 4 threads. Each thread computes its index from its block and thread position, loads one element of a and one of b from HBM, adds them, and stores one element of c. Thread 1 of block 2 handles element 9.`}
    >
      <Label at={{ x: 24, y: 44 }} text="Your program, on the CPU" />
      <Code at={{ x: 24, y: 66 }} lines={["c = a + b", "", "add<<<4, 4>>>(a, b, c);", "//  4 blocks, 4 threads each"]} faded={(i) => i === 3} />

      <Label at={{ x: 24, y: 164 }} text="The kernel, on the GPU" opacity={at < 1 ? 0.3 : 1} />
      <Code
        at={{ x: 24, y: 186 }}
        opacity={at < 1 ? 0.3 : 1}
        lines={["void add(a, b, c) {", "  i = blockIdx.x * blockDim.x", "      + threadIdx.x;", "  c[i] = a[i] + b[i];", "}"]}
      />
      {one && <Label at={{ x: 24, y: 296 }} text={[`block ${BLOCK}, thread ${THREAD}:`, `i = ${BLOCK} × ${PER_BLOCK} + ${THREAD} = ${MINE}`]} kind="note" tone="brown" />}

      <Label at={{ x: x0 + w, y: 44 }} text="in HBM" kind="num" tone="muted" anchor="end" />
      <Matrix box={a} label="a" labelAt="left" rows={1} cols={N} cell={input} />
      <Matrix box={b} label="b" labelAt="left" rows={1} cols={N} cell={input} />
      <Matrix box={c} label="c" labelAt="left" rows={1} cols={N} cell={output} />
      <Label at={{ x: x0 + w, y: c.y + c.h + 16 }} text="in HBM" kind="num" tone="muted" anchor="end" />

      {at === 0 && <Arrow from={{ x: 196, y: 92 }} to={{ x: x0 - 8, y: 196 }} tone="brown" weight={1.4} bend={-10} />}
      {Array.from({ length: BLOCKS }, (_, k) => {
        const bb = blockBox(k);
        return (
          <g key={k}>
            <Rect box={bb} tone="brown" fill="paper" weight={one && k === BLOCK ? 1.8 : 1.1} seed={k} />
            <Label at={{ x: bb.x + 7, y: bb.y + 15 }} text={`block ${k}`} kind="num" tone="brown" />
            <Threads box={box(x0 + k * PER_BLOCK * cell, bb.y + 26, PER_BLOCK * cell, 40)} count={PER_BLOCK} active={at >= 2 ? (t) => running(k * PER_BLOCK + t) : undefined} seed={k} />
            {Array.from({ length: PER_BLOCK }, (_, t) => {
              const i = k * PER_BLOCK + t;
              return <Label key={t} at={{ x: col(i), y: bb.y + 85 }} text={at >= 1 ? String(i) : String(t)} kind="num" tone={at >= 1 ? "ink" : "muted"} anchor="middle" size={9.5} opacity={at >= 2 && !running(i) ? 0.35 : 1} />;
            })}
          </g>
        );
      })}
      {at < 2 && <Label at={{ x: x0 + w, y: 264 }} text={at === 1 ? "i, worked out by each thread" : "threadIdx, within each block"} kind="num" tone="muted" anchor="end" size={9.5} />}

      {Array.from({ length: N }, (_, i) =>
        running(i) ? (
          <g key={i}>
            <Flow from={{ x: col(i), y: b.y + b.h + 5 }} to={{ x: col(i), y: 145 }} weight={one ? 1.8 : 1.1} />
            <Flow from={{ x: col(i), y: 252 }} to={{ x: col(i), y: c.y - 5 }} weight={one ? 1.8 : 1.1} />
          </g>
        ) : null,
      )}
      {one && <Label at={{ x: col(MINE) + 9, y: 130 }} text="load" kind="num" tone="green" />}
      {one && <Label at={{ x: col(MINE) + 9, y: 276 }} text="store" kind="num" tone="green" />}
    </Figure>
  );
}
