import type { ReactNode } from "react";
import type { Point } from "../layout";
import { Arrow, type ArrowProps, Label } from "../sketch/primitives";
import { Cells, type CellsProps } from "./Cells";
import { fade, PartLabel, type PartProps } from "./part";

// Data itself: the matrices a kernel works on, and the movement of data between parts.

/** A matrix or tensor, as a grid of elements. `cell` marks the elements a step touches. */
export function Matrix({ box: b, label, detail, labelAt, faded, bold, seed, rows = 8, cols = 8, cell, plain }: PartProps & Partial<Pick<CellsProps, "rows" | "cols" | "cell" | "plain">>) {
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="var(--dlv-paper)" />
      <Cells box={b} rows={rows} cols={cols} tone="ink" cell={cell} plain={plain} weight={bold ? 2 : 1.3} seed={seed} />
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

export type FlowProps = Omit<ArrowProps, "flow"> & {
  /** Text set beside the middle of the arrow. */
  label?: ReactNode;
  /** Where the label sits relative to the arrow's middle, in px. */
  labelOffset?: Point;
  speed?: "slow" | "fast";
  /** Hold the dashes still. */
  still?: boolean;
};

/** Data moving from one part to another. Green by default, because what moves is data. */
export function Flow({ label, labelOffset = { x: 0, y: -8 }, speed, still, tone = "green", weight = 1.8, opacity, ...arrow }: FlowProps) {
  const mid = { x: (arrow.from.x + arrow.to.x) / 2 + labelOffset.x, y: (arrow.from.y + arrow.to.y) / 2 + labelOffset.y };
  return (
    <g opacity={opacity} className="dlv-fade">
      <Arrow {...arrow} tone={tone} weight={weight} flow={still ? false : (speed ?? true)} />
      {label && <Label at={mid} text={label} kind="num" tone={tone} anchor="middle" />}
    </g>
  );
}
