import type { ReactNode } from "react";
import { type Box, box, edge } from "../layout";
import { CudaCores, TensorCore } from "../parts/compute";
import { Flow } from "../parts/data";
import { Hbm, Registers, SharedMemory } from "../parts/memory";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Label, Line } from "../sketch/primitives";

// Widths are log2 of the capacity in bytes, so each step to the right is a doubling.
const width = (bytes: number) => (Math.log2(bytes) - 14) * 21;
const KB = 1024;

/**
 * The three places a kernel can keep data on an H100, nearest the cores first, with how fast data
 * moves between them. Sizes are NVIDIA's; the shared memory rate is the ThunderKittens authors'
 * figure for shared memory and L1 together, over the whole GPU.
 */
export function MemoryLadder({ caption, theme }: { caption?: ReactNode; theme?: FigureProps["theme"] }) {
  const left = 168;
  const tc = box(left, 30, 56, 40);
  const regs = box(left, 112, width(256 * KB), 26);
  const smem = box(left, 204, width(227 * KB), 34);
  const hbm = box(left, 304, width(80 * KB * KB * KB), 44);
  const rung = (b: Box, name: string, where: string, size?: string) => (
    <g>
      <Label at={{ x: left - 16, y: b.y + b.h / 2 }} text={name} anchor="end" />
      <Label at={{ x: left - 16, y: b.y + b.h / 2 + 14 }} text={where} kind="num" tone="muted" anchor="end" />
      {size && <Label at={{ x: b.x + b.w + 12, y: b.y + b.h / 2 + 4 }} text={size} kind="num" size={11.5} />}
    </g>
  );
  const link = (from: Box, to: Box, rate: string, speed: "slow" | "fast", weight: number) => (
    <g>
      <Flow from={{ x: left + 28, y: from.y + from.h + 8 }} to={{ x: left + 28, y: to.y - 9 }} head="both" weight={weight} speed={speed} />
      <Label at={{ x: left + 44, y: (from.y + from.h + to.y) / 2 + 4 }} text={rate} kind="num" tone="green" size={11.5} />
    </g>
  );
  return (
    <Figure
      height={372}
      theme={theme}
      caption={caption}
      alt="The H100's memory as a ladder below the cores, widths on a log scale. Registers: 256 KB per SM. Shared memory: up to 227 KB per SM, moving data to registers at about 33 TB/s. HBM3: 80 GB for the whole GPU, moving data to the SMs at 3.35 TB/s."
    >
      <TensorCore box={tc} label={null} />
      <CudaCores box={box(tc.x + tc.w + 14, tc.y + 6, 120, 28)} label={null} />
      {rung(tc, "Cores", "per SM")}
      <Label at={{ x: tc.x + tc.w + 148, y: tc.y + 18 }} text="4 tensor" kind="num" />
      <Label at={{ x: tc.x + tc.w + 148, y: tc.y + 32 }} text="128 CUDA" kind="num" />
      <Line from={edge(tc, "bottom", 0.5, 6)} to={{ x: left + 28, y: regs.y - 7 }} tone="brown" weight={1.2} />

      <Registers box={regs} label={null} cols={8} rows={2} />
      {rung(regs, "Registers", "per SM", "256 KB")}
      {link(regs, smem, "~33 TB/s", "fast", 3)}
      <SharedMemory box={smem} label={null} cols={8} rows={2} />
      {rung(smem, "Shared memory", "per SM", "227 KB")}
      {link(smem, hbm, "3.35 TB/s", "slow", 1.4)}
      <Hbm box={hbm} label={null} layers={4} />
      {rung(hbm, "HBM3", "whole GPU", "80 GB")}
      <Label at={{ x: 692, y: 362 }} text="widths: log scale" kind="num" tone="muted" anchor="end" size={9.5} />
    </Figure>
  );
}
