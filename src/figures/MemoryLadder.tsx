import type { ReactNode } from "react";
import { type Box, box, edge } from "../layout";
import { CudaCores, TensorCore } from "../parts/compute";
import { Flow } from "../parts/data";
import { Hbm, L2Cache, Registers, SharedMemory } from "../parts/memory";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Label, Line } from "../sketch/primitives";

// Widths are log2 of the capacity in bytes, so each step to the right is a doubling.
const width = (bytes: number) => (Math.log2(bytes) - 14) * 21;
const KB = 1024;

/** The H100's memory, nearest the arithmetic first: each level down is larger and slower to reach. */
export function MemoryLadder({ caption, theme }: { caption?: ReactNode; theme?: FigureProps["theme"] }) {
  const left = 168;
  const tc = box(left, 30, 56, 40);
  const regs = box(left, 112, width(256 * KB), 26);
  const smem = box(left, 180, width(256 * KB), 34);
  const l2 = box(left, 256, width(50 * KB * KB), 34);
  const hbm = box(left, 332, width(80 * KB * KB * KB), 44);
  const rung = (b: Box, name: string, where: string, size?: string, rate?: string) => (
    <g>
      <Label at={{ x: left - 16, y: b.y + b.h / 2 }} text={name} anchor="end" />
      <Label at={{ x: left - 16, y: b.y + b.h / 2 + 14 }} text={where} kind="num" tone="muted" anchor="end" />
      {size && <Label at={{ x: b.x + b.w + 12, y: b.y + b.h / 2 + (rate ? -2 : 4) }} text={size} kind="num" size={11.5} />}
      {rate && <Label at={{ x: b.x + b.w + 12, y: b.y + b.h / 2 + 13 }} text={rate} kind="num" tone="green" />}
    </g>
  );
  const link = (from: Box, to: Box, speed: "slow" | "fast" | undefined, weight: number) => (
    <Flow from={{ x: left + 28, y: from.y + from.h + 7 }} to={{ x: left + 28, y: to.y - 8 }} head="both" weight={weight} speed={speed} />
  );
  return (
    <Figure
      height={400}
      theme={theme}
      caption={caption}
      alt="The H100's memory levels drawn as a ladder, with widths on a log scale. Registers: 256 KB per SM. Shared memory and L1: 256 KB per SM, about 33 TB/s. L2 cache: 50 MB, 12 TB/s. HBM3: 80 GB, 3.35 TB/s. Each level further from the cores is larger and has less bandwidth."
    >
      <TensorCore box={tc} label={null} />
      <CudaCores box={box(tc.x + tc.w + 14, tc.y + 6, 120, 28)} label={null} />
      {rung(tc, "Cores", "per SM")}
      <Label at={{ x: tc.x + tc.w + 148, y: tc.y + 18 }} text="4 tensor" kind="num" />
      <Label at={{ x: tc.x + tc.w + 148, y: tc.y + 32 }} text="128 CUDA" kind="num" />
      <Line from={edge(tc, "bottom", 0.5, 6)} to={{ x: left + 28, y: regs.y - 7 }} tone="brown" weight={1.2} />

      <Registers box={regs} label={null} cols={8} rows={2} />
      {rung(regs, "Registers", "per SM", "256 KB")}
      {link(regs, smem, "fast", 2.6)}
      <SharedMemory box={smem} label={null} cols={8} rows={2} />
      {rung(smem, "Shared memory / L1", "per SM", "256 KB", "~33 TB/s")}
      {link(smem, l2, undefined, 2)}
      <L2Cache box={l2} label={null} />
      {rung(l2, "L2 cache", "whole GPU", "50 MB", "12 TB/s")}
      {link(l2, hbm, "slow", 1.4)}
      <Hbm box={hbm} label={null} layers={4} />
      {rung(hbm, "HBM3", "whole GPU", "80 GB", "3.35 TB/s")}

      <Label at={{ x: 480, y: 122 }} text={["closer to the arithmetic:", "smaller, and faster to reach"]} kind="note" />
      <Label at={{ x: 480, y: 196 }} text={["widths are on a log scale:", "L2 holds about 200 SMs' worth", "of shared memory, and HBM", "holds 1,600 L2s"]} kind="note" tone="muted" />
    </Figure>
  );
}
