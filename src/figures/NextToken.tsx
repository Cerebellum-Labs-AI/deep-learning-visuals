"use client";

import { type ReactNode, useState } from "react";
import { Player } from "../controls/Player";
import { box } from "../layout";
import { LaunchGrid } from "../parts/compute";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Arrow, Code, Dim, Label } from "../sketch/primitives";

// One forward pass of a decoder-only transformer (pre-norm, GPT style), one operation per row,
// with the kind of kernel each one launches. Simplified: real stacks fuse some of these into one
// kernel and split others into several.
type Op = { does: string; kernel: string; heavy?: boolean; layer?: boolean };
const ops: Op[] = [
  { does: "look up the tokens' vectors", kernel: "gather" },
  { does: "normalize", kernel: "norm", layer: true },
  { does: "attention: make queries, keys, values", kernel: "matmul", heavy: true, layer: true },
  { does: "attention: score every pair of tokens", kernel: "matmul", heavy: true, layer: true },
  { does: "attention: turn scores into weights", kernel: "softmax", layer: true },
  { does: "attention: mix the values", kernel: "matmul", heavy: true, layer: true },
  { does: "attention: project the result", kernel: "matmul", heavy: true, layer: true },
  { does: "add to what came in", kernel: "add", layer: true },
  { does: "normalize", kernel: "norm", layer: true },
  { does: "MLP: expand", kernel: "matmul", heavy: true, layer: true },
  { does: "MLP: activation", kernel: "gelu", layer: true },
  { does: "MLP: contract", kernel: "matmul", heavy: true, layer: true },
  { does: "add to what came in", kernel: "add", layer: true },
  { does: "normalize", kernel: "norm" },
  { does: "score every word in the vocabulary", kernel: "matmul", heavy: true },
  { does: "turn scores into probabilities", kernel: "softmax" },
  { does: "pick one", kernel: "sample" },
];

/**
 * Generating one token: a single line on the CPU becomes a long run of kernel launches on the GPU.
 * It opens showing every launch; the controls, or a click on a row, step through them in order.
 */
export function NextToken({ caption, theme }: { caption?: ReactNode; theme?: FigureProps["theme"] }) {
  const [at, setAt] = useState(ops.length);
  const stepping = at < ops.length;
  const top = 104;
  const step = 22;
  const y = (i: number) => top + i * step;
  const first = ops.findIndex((o) => o.layer);
  const last = ops.length - 1 - [...ops].reverse().findIndex((o) => o.layer);
  const now = ops[at - 1];
  return (
    <Figure
      height={top + ops.length * step + 16}
      theme={theme}
      caption={caption}
      controls={
        <Player
          at={at}
          count={ops.length}
          onChange={setAt}
          name="Kernel launches"
          status={stepping ? `Launch ${at} of ${ops.length}: ${now.kernel}, to ${now.does.replace("attention: ", "").replace("MLP: ", "")}.` : `${ops.length} launches for one pass. Press Play, or click a row.`}
        />
      }
      alt={`Generating one token. One line of code on the CPU, next = model(tokens), becomes a sequence of kernel launches on the GPU: ${ops.map((o) => o.kernel).join(", ")}. ${ops.filter((o) => o.layer).length} of them are one layer and repeat for every layer. Matrix multiplies are marked as most of the arithmetic.`}
    >
      <Label at={{ x: 24, y: 34 }} text="Your program, on the CPU" />
      <Code at={{ x: 24, y: 56 }} lines={["next = model(tokens)"]} />
      <Label at={{ x: 24, y: 86 }} text="what that line does" kind="num" tone="muted" />
      <Label at={{ x: 372, y: 34 }} text="Kernels launched on the GPU" />
      <Label at={{ x: 372, y: 86 }} text="one launch per operation" kind="num" tone="muted" />

      {ops.map((op, i) => {
        const current = stepping && i === at - 1;
        const strong = stepping ? current : op.heavy;
        return (
          <g key={i} opacity={i < at ? 1 : 0.22} className="dlv-fade" onClick={() => setAt(i + 1)} style={{ cursor: "pointer" }}>
            <rect x={16} y={y(i) - step / 2} width={540} height={step} fill={current ? "var(--dlv-ink-wash)" : "transparent"} />
            <Label at={{ x: 24, y: y(i) + 4 }} text={op.does} kind="label" size={11} tone={strong ? "ink" : "muted"} />
            <Arrow from={{ x: 290, y: y(i) }} to={{ x: 362, y: y(i) }} tone="brown" weight={strong ? 1.5 : 0.9} flow={current ? "fast" : undefined} seed={i} />
            <LaunchGrid box={box(372, y(i) - 6, 104, 12)} rows={1} cols={8} label={null} active={op.heavy ? () => true : undefined} seed={i} />
            <Label at={{ x: 488, y: y(i) + 4 }} text={op.kernel} kind="num" tone={op.heavy ? "brown" : "muted"} />
          </g>
        );
      })}

      <Dim from={{ x: 566, y: y(first) - 8 }} to={{ x: 566, y: y(last) + 8 }} text="one layer" offset={0} />
      <Label at={{ x: 576, y: (y(first) + y(last)) / 2 + 26 }} text={["a model repeats", "this for every", "layer it has"]} kind="note" />
      <Label at={{ x: 576, y: y(last) + 44 }} text={["matmuls are nearly", "all the arithmetic"]} kind="note" tone="brown" />
    </Figure>
  );
}
