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
    note: "Your program wants c = (a + b) × k, for two arrays of 16 numbers that are already in the GPU's memory. The CPU does not do the arithmetic. It launches kernels, and for each one asks for 16 threads: 4 blocks of 4. (Real launches use far bigger numbers; these are small so they fit in the picture.)",
  },
  {
    label: "The kernel",
    note: "A kernel is the whole job written for one thread: work out which element is mine, do the arithmetic for that one element, store the result. All 16 threads run exactly these lines. The only thing that differs between them is their position.",
  },
  {
    label: "One thread",
    note: "Take thread 1 of block 2 in the add kernel. Its position gives i = 2 × 4 + 1 = 9, so it loads a[9] and b[9] from HBM into its registers, a core adds them, and it writes the sum to t[9]. It never looks at any other element.",
  },
  {
    label: "Naive",
    note: "The naive way is one kernel per operation. The add kernel writes every sum out to HBM as t. Then the mul kernel reads t back in, multiplies by k, and writes c. Each element makes 3 trips out of HBM and 2 trips back.",
  },
  {
    label: "Optimized",
    note: "One kernel does both. Each thread keeps its sum in a register and multiplies it right there, so t never exists in HBM. 2 trips out, 1 trip back, and the same answer.",
  },
];

/**
 * A small kernel, c = (a + b) * k, followed from the line of code that asks for it to the threads that do it,
 * and then done twice: as two kernels with the sum parked in HBM between them, and as one kernel that keeps it in a register.
 */
export function VectorAdd({ caption, theme, notes }: { caption?: ReactNode; theme?: FigureProps["theme"]; /** The text under each step, in order, to replace the built-in wording. */ notes?: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const x0 = 312;
  const cell = 23.5;
  const w = cell * N;
  const a = box(x0, 50, w, 16);
  const b = box(x0, 74, w, 16);
  const t = box(x0, 222, w, 16);
  const c = box(x0, 374, w, 16);
  const ROW = [118, 270]; // top of each kernel's row of blocks
  const ROW_H = 72;
  const col = (i: number) => x0 + (i + 0.5) * cell;
  const one = at === 2;
  const naive = at === 3;
  const fused = at === 4;
  const all = naive || fused;
  const running = (i: number) => all || (one && i === MINE);
  const input = (_: number, i: number) => ({ tone: "green", mark: running(i) ? "solid" : "wash" }) as const;
  const written = (on: (i: number) => boolean) => (_: number, i: number) => (on(i) ? ({ tone: "green", mark: "solid" } as const) : undefined);
  const dim = at === 1 || one ? 0.3 : 1; // the second kernel waits while the first is explained
  const weight = one ? 1.8 : 1.1;

  const blocks = (y: number, h: number, name: string, active: ((i: number) => boolean) | undefined, numbered: boolean) => (
    <g>
      <Label at={{ x: x0 - 10, y: y + h / 2 + 4 }} text={name} kind="num" tone="brown" anchor="end" />
      {Array.from({ length: BLOCKS }, (_, k) => {
        const bb = box(x0 + k * PER_BLOCK * cell + 3, y, PER_BLOCK * cell - 6, h);
        return (
          <g key={k}>
            <Rect box={bb} tone="brown" fill="paper" weight={one && active && k === BLOCK ? 1.8 : 1.1} seed={k + y} />
            <Label at={{ x: bb.x + 7, y: bb.y + 14 }} text={`block ${k}`} kind="num" tone="brown" size={9.5} />
            <Threads box={box(x0 + k * PER_BLOCK * cell, bb.y + 22, PER_BLOCK * cell, h - 44)} count={PER_BLOCK} active={active ? (n) => active(k * PER_BLOCK + n) : undefined} seed={k + y} />
            {Array.from({ length: PER_BLOCK }, (_, n) => {
              const i = k * PER_BLOCK + n;
              return <Label key={n} at={{ x: col(i), y: bb.y + h - 8 }} text={numbered ? String(i) : String(n)} kind="num" tone={numbered ? "ink" : "muted"} anchor="middle" size={9.5} opacity={active && !active(i) ? 0.35 : 1} />;
            })}
          </g>
        );
      })}
    </g>
  );
  const flows = (from: number, to: number, on: (i: number) => boolean) => Array.from({ length: N }, (_, i) => (on(i) ? <Flow key={`${from}-${i}`} from={{ x: col(i), y: from }} to={{ x: col(i), y: to }} weight={weight} /> : null));

  return (
    <Figure
      height={420}
      theme={theme}
      caption={caption}
      controls={<Steps steps={steps.map((s, i) => ({ ...s, note: notes?.[i] ?? s.note }))} at={at} onChange={setAt} name="A simple kernel" />}
      alt={`Computing c = (a + b) × k for two arrays of 16 numbers on a GPU, step ${at + 1} of ${steps.length}: ${steps[at].label}. Kernels are launched as 4 blocks of 4 threads; each thread computes its index from its block and thread position and handles one element. Done naively as two kernels, add then mul, every sum is stored to HBM as a temporary array t and loaded back: 3 loads and 2 stores per element. Done as one kernel, the sum stays in a register: 2 loads and 1 store per element, and t never exists.`}
    >
      <Label at={{ x: 24, y: 40 }} text="Your program, on the CPU" />
      <Code
        at={{ x: 24, y: 62 }}
        lines={fused ? ["c = (a + b) * k", "", "add_mul<<<4, 4>>>(a, b, k, c);"] : ["c = (a + b) * k", "", "add<<<4, 4>>>(a, b, t);", "mul<<<4, 4>>>(t, k, c);"]}
      />

      <Label at={{ x: 24, y: 144 }} text={fused ? "The kernel, on the GPU" : "The kernels, on the GPU"} opacity={at < 1 ? 0.3 : 1} />
      {fused ? (
        <Code at={{ x: 24, y: 166 }} lines={["void add_mul(a, b, k, c) {", "  i = blockIdx.x * blockDim.x", "      + threadIdx.x;", "  s = a[i] + b[i];  // a register", "  c[i] = s * k;", "}"]} />
      ) : (
        <>
          <Code at={{ x: 24, y: 166 }} opacity={at < 1 ? 0.3 : 1} lines={["void add(a, b, t) {", "  i = blockIdx.x * blockDim.x", "      + threadIdx.x;", "  t[i] = a[i] + b[i];", "}"]} />
          <Code at={{ x: 24, y: 166 + 5 * 15.75 }} opacity={at < 1 || one ? 0.3 : 1} lines={["void mul(t, k, c) {", "  i = ...;  // the same", "  c[i] = t[i] * k;", "}"]} />
        </>
      )}
      {one && <Label at={{ x: 24, y: 334 }} text={[`block ${BLOCK}, thread ${THREAD} of add:`, `i = ${BLOCK} × ${PER_BLOCK} + ${THREAD} = ${MINE}`]} kind="note" tone="brown" />}
      {all && <Label at={{ x: 24, y: 334 }} text={["per element:", naive ? "3 loads, 2 stores" : "2 loads, 1 store"]} kind="note" tone="green" />}
      {fused && <Label at={{ x: 24, y: 384 }} text="t is never written" kind="note" tone="muted" />}

      <Label at={{ x: x0 + w, y: 38 }} text="in HBM" kind="num" tone="muted" anchor="end" />
      <Matrix box={a} label="a" labelAt="left" rows={1} cols={N} cell={input} />
      <Matrix box={b} label="b" labelAt="left" rows={1} cols={N} cell={input} />
      <Matrix box={c} label="c" labelAt="left" rows={1} cols={N} cell={written(() => all)} faded={dim < 1} />
      <Label at={{ x: x0 + w, y: c.y + c.h + 16 }} text="in HBM" kind="num" tone="muted" anchor="end" />

      {at === 0 && <Arrow from={{ x: 196, y: 104 }} to={{ x: x0 - 44, y: ROW[0] + ROW_H / 2 }} tone="brown" weight={1.4} bend={-8} />}

      {fused ? (
        <>
          {blocks(ROW[0], ROW[1] + ROW_H - ROW[0], "add_mul", () => true, true)}
          {flows(b.y + b.h + 5, ROW[0] - 5, () => true)}
          {flows(ROW[1] + ROW_H + 5, c.y - 5, () => true)}
        </>
      ) : (
        <>
          {blocks(ROW[0], ROW_H, "add", at >= 2 ? running : undefined, at >= 1)}
          <Matrix box={t} label="t" labelAt="left" rows={1} cols={N} cell={written(running)} />
          <g opacity={dim} className="dlv-fade">
            {blocks(ROW[1], ROW_H, "mul", naive ? () => true : undefined, at >= 1)}
          </g>
          {flows(b.y + b.h + 5, ROW[0] - 5, running)}
          {flows(ROW[0] + ROW_H + 5, t.y - 5, running)}
          {flows(t.y + t.h + 5, ROW[1] - 5, () => naive)}
          {flows(ROW[1] + ROW_H + 5, c.y - 5, () => naive)}
          {one && <Label at={{ x: col(MINE) + 9, y: 108 }} text="load" kind="num" tone="green" />}
          {one && <Label at={{ x: col(MINE) + 9, y: 210 }} text="store" kind="num" tone="green" />}
        </>
      )}
    </Figure>
  );
}
