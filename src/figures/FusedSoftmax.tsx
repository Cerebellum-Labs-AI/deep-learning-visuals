"use client";

import { type ReactNode, useState } from "react";
import { Steps, type Step } from "../controls/Steps";
import { type Box, box, edge } from "../layout";
import { Flow } from "../parts/data";
import { Hbm, Registers, Store } from "../parts/memory";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Hatch, Label, Rect } from "../sketch/primitives";

const steps: Step[] = [
  {
    label: "Five kernels",
    note: "Softmax as five library calls. Each one is its own kernel: it reads its inputs from HBM, does one cheap operation, and writes the whole result back for the next to read again. For an M × N input that is 5MN + 2M elements read and 3MN + 2M written.",
  },
  {
    label: "One fused kernel",
    note: "The same arithmetic in one kernel. A row is read once, the max, the exponentials and the sum stay in registers, and only the answer is written back: MN elements read, MN written. A quarter of the memory traffic, for the same result.",
  },
];

const ops = ["max", "x − max", "exp", "sum", "÷ sum"];

/** Softmax as five kernels and as one: the arithmetic is the same, the trips to HBM are not. */
export function FusedSoftmax({ caption, theme, notes }: { caption?: ReactNode; theme?: FigureProps["theme"]; /** The text under each step, in order, to replace the built-in wording. */ notes?: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const fused = at === 1;
  const hbm = box(28, 46, 214, 338);
  // what sits in HBM: the input, four intermediates, the output. M-sized ones are drawn narrow.
  const names = ["x", "row max", "x − max", "exp", "row sum", "y"];
  const wide = [true, false, true, true, false, true];
  const store = (k: number): Box => box(48, 62 + k * 53, wide[k] ? 174 : 64, 34);
  const op = (k: number): Box => box(352, 88 + k * 53, 92, 30);
  const chip = box(322, 46, 152, 338);
  const reads: [number, number][] = [[0, 0], [0, 1], [1, 1], [2, 2], [3, 3], [3, 4], [4, 4]];
  const tall = fused ? [1, 1] : [5.3, 3.3];
  const unit = 30;
  const base = 356;
  return (
    <Figure
      height={420}
      theme={theme}
      caption={caption}
      controls={<Steps steps={steps.map((s, i) => ({ ...s, note: notes?.[i] ?? s.note }))} at={at} onChange={setAt} name="Softmax implementation" />}
      alt={
        fused
          ? "Fused softmax: the input is read from HBM once, all five operations happen on the SM with intermediates in registers, and the output is written once. MN elements read and MN written."
          : "Unfused softmax: five kernels in sequence. Each reads its inputs from HBM and writes its result back, leaving four intermediate tensors in HBM. 5MN + 2M elements read and 3MN + 2M written."
      }
    >
      <Hbm box={hbm} layers={1} hatch={false} />
      {names.map((name, k) => {
        const gone = fused && k > 0 && k < 5;
        return <Store key={name} box={store(k)} label={name} detail={wide[k] ? "M × N" : "M"} faded={gone} bold={k === 0 || k === 5} />;
      })}

      <Rect box={chip} tone="ink" fill="paper" />
      <Label at={{ x: chip.x + 1, y: chip.y - 7 }} text="On an SM" />
      <Label at={{ x: chip.x + chip.w - 1, y: chip.y - 7 }} text={fused ? "1 kernel" : "5 kernels"} kind="num" tone="muted" anchor="end" />

      {fused && <Rect box={box(op(0).x - 10, op(0).y - 10, 112, 262)} tone="brown" bold />}
      {ops.map((name, k) => (
        <g key={name}>
          <Rect box={op(k)} tone="brown" fill="wash" weight={fused ? 0.9 : 1.3} />
          <Label at={{ x: op(k).x + 46, y: op(k).y + 19 }} text={name} tone="brown" anchor="middle" />
        </g>
      ))}
      <Registers box={box(342, 356, 112, 16)} label={null} cols={10} faded={!fused} cell={(_, c) => (fused && c < 7 ? "green" : undefined)} />
      {fused && <Label at={{ x: 398, y: 401 }} text="intermediates stay in registers" kind="num" tone="muted" anchor="middle" />}

      {fused ? (
        <g>
          <Flow from={edge(store(0), "right", 0.5, 8)} to={{ x: op(0).x - 18, y: op(0).y + 4 }} weight={2} label="read once" labelOffset={{ x: -4, y: -14 }} />
          <Flow from={{ x: op(4).x - 18, y: op(4).y + 24 }} to={edge(store(5), "right", 0.5, 8)} weight={2} label="write once" labelOffset={{ x: 4, y: 22 }} />
        </g>
      ) : (
        <g>
          {reads.map(([s, o]) => (
            <Flow key={`r${s}${o}`} from={edge(store(s), "right", 0.5, 7)} to={{ x: op(o).x - 7, y: op(o).y + (s === o ? 8 : 15) }} weight={wide[s] ? 1.7 : 1} />
          ))}
          {ops.map((_, k) => (
            <Flow key={`w${k}`} from={{ x: op(k).x - 7, y: op(k).y + 24 }} to={edge(store(k + 1), "right", 0.62, 7)} weight={wide[k + 1] ? 1.7 : 1} />
          ))}
        </g>
      )}

      <Label at={{ x: 540, y: 39 }} text="Elements moved" kind="title" />
      {(["read", "written"] as const).map((name, k) => {
        const x = 548 + k * 78;
        const h = tall[k] * unit;
        const bar = box(x, base - h, 46, h);
        return (
          <g key={name} className="dlv-fade">
            <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} fill="var(--dlv-green-wash)" />
            {k === 0 && <Hatch box={bar} gap={7} />}
            <Rect box={bar} tone="green" />
            <Label at={{ x: x + 23, y: bar.y - 8 }} text={fused ? "MN" : k === 0 ? "5MN + 2M" : "3MN + 2M"} kind="num" anchor="middle" />
            <Label at={{ x: x + 23, y: base + 17 }} text={name} anchor="middle" />
          </g>
        );
      })}
      {fused && <Label at={{ x: 610, y: 150 }} text={["about a quarter", "of the traffic"]} kind="note" anchor="middle" />}
    </Figure>
  );
}
