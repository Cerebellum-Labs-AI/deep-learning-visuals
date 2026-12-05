import type { ReactNode } from "react";
import { box, edge } from "../layout";
import { Sm, SmArray } from "../parts/compute";
import { Flow } from "../parts/data";
import { Hbm, L2Cache } from "../parts/memory";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Callout, Label, Line } from "../sketch/primitives";

/** An H100 from memory to arithmetic: HBM, the L2 cache, the 132 SMs, and one SM opened up. */
export function H100Map({ caption, theme }: { caption?: ReactNode; theme?: FigureProps["theme"] }) {
  const hbm = box(28, 50, 132, 132);
  const l2 = box(236, 88, 150, 56);
  const sms = box(462, 50, 230, 132);
  const sm = box(150, 262, 420, 226);
  const picked = 71;
  // the picked SM's place in the array: 22 columns, 6 rows
  const cell = { x: sms.x + (sms.w / 22) * (picked % 22 + 0.5), y: sms.y + (sms.h / 6) * (Math.floor(picked / 22) + 1) };
  return (
    <Figure
      height={520}
      theme={theme}
      caption={caption}
      alt="Diagram of an NVIDIA H100. 80 GB of HBM3 connects at 3.35 TB/s to a 50 MB L2 cache, which feeds 132 streaming multiprocessors. One streaming multiprocessor is enlarged: shared memory across the top, and four quadrants below it, each with a warp scheduler, a register file, CUDA cores and a tensor core. Each SM has 128 CUDA cores and 4 tensor cores. The L2 cache is managed by the hardware."
    >
      <Hbm box={hbm} label="HBM3" detail="80 GB" />
      <L2Cache box={l2} detail="50 MB" halves={1} />
      <SmArray box={sms} label="SMs" detail="132" active={(i) => i === picked} />
      <Flow from={edge(hbm, "right", 0.5, 8)} to={edge(l2, "left", 0.5, 8)} head="both" label="3.35 TB/s" />
      <Flow from={edge(l2, "right", 0.5, 8)} to={edge(sms, "left", 0.5, 10)} head="both" speed="fast" />

      <Line from={{ x: cell.x - 5, y: cell.y }} to={{ x: sm.x + sm.w - 2, y: sm.y - 4 }} tone="brown" weight={0.9} dashed />
      <Line from={{ x: cell.x - 9, y: cell.y }} to={{ x: sm.x + 2, y: sm.y - 4 }} tone="brown" weight={0.9} dashed />

      <Sm box={sm} label={null} annotate sharedDetail="up to 227 KB of a 256 KB L1" />
      <Label at={{ x: l2.x + l2.w / 2, y: l2.y + l2.h + 20 }} text="managed by the hardware" kind="note" tone="green" anchor="middle" />

      <Callout at={{ x: 24, y: 300 }} from={{ x: 62, y: 280 }} to={{ x: sm.x - 5, y: sm.y + 10 }} text={["one SM,", "opened up"]} bend={-6} />
      <Callout at={{ x: 590, y: 352 }} to={{ x: sm.x + sm.w - 6, y: sm.y + 92 }} text="warp scheduler" tone="brown" bend={-5} />
      <Callout at={{ x: 590, y: 386 }} to={{ x: sm.x + sm.w - 6, y: sm.y + 124 }} text={["registers,", "64K per SM"]} tone="green" bend={-3} />
      <Callout at={{ x: 590, y: 438 }} to={{ x: sm.x + sm.w - 6, y: sm.y + 152 }} text={["CUDA cores,", "128 per SM"]} tone="brown" bend={4} />
      <Callout at={{ x: 590, y: 496 }} to={{ x: sm.x + sm.w - 6, y: sm.y + 190 }} text={["tensor cores,", "4 per SM"]} tone="brown" bend={5} />
      <Label at={{ x: 24, y: 400 }} text={["four quadrants", "per SM"]} kind="note" />
    </Figure>
  );
}
