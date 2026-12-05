"use client";

import { type ReactNode, useState } from "react";
import { Steps, type Step } from "../controls/Steps";
import { box } from "../layout";
import { Warp } from "../parts/compute";
import { Matrix } from "../parts/data";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Callout, Label } from "../sketch/primitives";

const N = 8; // the drawing's matrices are 8 x 8, and it shows 8 of a warp's 32 threads
const I = 2; // the step of the dot product being drawn

const steps: Step[] = [
  {
    label: "Naive",
    note: "Neighbouring threads compute elements one below the other in C. At each step of the dot product they all want the same element of B, and eight elements of A that sit a whole row apart in memory. Every load is its own transaction.",
  },
  {
    label: "Coalesced",
    note: "Change two lines so neighbouring threads compute elements side by side in C instead. Now they share one element of A and want eight elements of B that sit side by side, and the hardware fetches those in a single transaction.",
  },
];

/** Why the mapping from thread to matrix element decides how many memory transactions a warp makes. */
export function Coalescing({ caption, theme, notes }: { caption?: ReactNode; theme?: FigureProps["theme"]; /** The text under each step, in order, to replace the built-in wording. */ notes?: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const naive = at === 0;
  const a = box(40, 58, 136, 136);
  const b = box(222, 58, 136, 136);
  const c = box(404, 58, 136, 136);
  const warp = box(586, 58, 106, 44);
  const stripA = box(40, 250, 640, 16);
  const stripB = box(40, 318, 640, 16);
  // which elements the eight threads touch: C[x][y] needs A[x][i] and B[i][y]
  const inA = (r: number, col: number) => col === I && (naive ? true : r === 3);
  const inB = (r: number, col: number) => r === I && (naive ? col === 3 : true);
  const inC = (r: number, col: number) => (naive ? col === 3 : r === 3);
  const read = { tone: "green", mark: "solid" } as const;
  return (
    <Figure
      height={372}
      theme={theme}
      caption={caption}
      controls={<Steps steps={steps.map((s, i) => ({ ...s, note: notes?.[i] ?? s.note }))} at={at} onChange={setAt} name="Thread mapping" />}
      alt={
        naive
          ? "Naive mapping. The warp's threads read one column of A, elements that are a full row apart in memory, and a single element of B."
          : "Coalesced mapping. The warp's threads read a single element of A and one row of B, elements that are consecutive in memory."
      }
    >
      <Matrix box={a} label="A" rows={N} cols={N} cell={(r, col) => (inA(r, col) ? read : undefined)} />
      <Matrix box={b} label="B" rows={N} cols={N} cell={(r, col) => (inB(r, col) ? read : undefined)} />
      <Matrix box={c} label="C" detail="written" rows={N} cols={N} cell={(r, col) => (inC(r, col) ? { tone: "brown", mark: "hatch" } : undefined)} />
      <Label at={{ x: 199, y: 130 }} text="×" kind="title" anchor="middle" size={16} />
      <Label at={{ x: 381, y: 130 }} text="=" kind="title" anchor="middle" size={16} />

      <Warp box={warp} threads={8} label="One warp" labelAt="above" />
      <Label at={{ x: warp.x, y: warp.y + warp.h + 16 }} text="8 of its 32 threads" kind="num" tone="muted" />
      <Label at={{ x: warp.x, y: warp.y + warp.h + 46 }} text={naive ? ["neighbours go", "down a column of C"] : ["neighbours go", "along a row of C"]} kind="note" tone="brown" />

      <Label at={{ x: stripA.x, y: stripA.y - 8 }} text="A as it lies in memory, row after row" />
      <Matrix box={stripA} rows={1} cols={N * N} cell={(_, k) => (inA(Math.floor(k / N), k % N) ? read : undefined)} />
      <Label at={{ x: stripB.x, y: stripB.y - 8 }} text="B as it lies in memory" />
      <Matrix box={stripB} rows={1} cols={N * N} cell={(_, k) => (inB(Math.floor(k / N), k % N) ? read : undefined)} />

      {naive ? (
        <Callout at={{ x: 470, y: 296 }} to={{ x: stripA.x + 10 * 42.5 + 5, y: stripA.y + stripA.h + 3 }} text="a row apart: 8 transactions" tone="green" bend={-4} />
      ) : (
        <Callout at={{ x: 300, y: 362 }} to={{ x: stripB.x + 10 * 19.5, y: stripB.y + stripB.h + 3 }} text="side by side: 1 transaction" tone="green" bend={4} />
      )}
    </Figure>
  );
}
