import type { ReactNode } from "react";
import type { Box } from "../layout";
import { Label } from "../sketch/primitives";
import type { Tone } from "../theme";

/** What every part accepts. A part draws itself inside `box` and nothing outside it but its label. */
export type PartProps = {
  box: Box;
  /** The part's name. Each part has a sensible default; pass null to leave it out. */
  label?: ReactNode | null;
  /** A spec or size shown with the name, e.g. "80 GB". */
  detail?: ReactNode;
  labelAt?: "above" | "below" | "inside" | "left" | "right";
  /** Fade the part back, for steps of a figure where it is not in play. */
  faded?: boolean;
  /** Draw it heavier, for the part a figure is about. */
  bold?: boolean;
  seed?: number;
};

export function PartLabel({ box: b, label, detail, labelAt = "above", tone = "ink" }: Pick<PartProps, "box" | "label" | "detail" | "labelAt"> & { tone?: Tone }) {
  if (!label && !detail) return null;
  switch (labelAt) {
    case "above":
      return (
        <g>
          {label && <Label at={{ x: b.x + 1, y: b.y - 7 }} text={label} tone={tone} />}
          {detail && <Label at={{ x: b.x + b.w - 1, y: b.y - 7 }} text={detail} kind="num" tone="muted" anchor="end" />}
        </g>
      );
    case "below":
      return (
        <g>
          {label && <Label at={{ x: b.x + 1, y: b.y + b.h + 15 }} text={label} tone={tone} />}
          {detail && <Label at={{ x: b.x + 1, y: b.y + b.h + (label ? 29 : 15) }} text={detail} kind="num" tone="muted" />}
        </g>
      );
    case "inside":
      return (
        <g>
          {label && <Label at={{ x: b.x + b.w / 2, y: b.y + b.h / 2 + (detail ? -2 : 4) }} text={label} tone={tone} anchor="middle" />}
          {detail && <Label at={{ x: b.x + b.w / 2, y: b.y + b.h / 2 + (label ? 13 : 4) }} text={detail} kind="num" tone="muted" anchor="middle" />}
        </g>
      );
    case "left":
      return (
        <g>
          {label && <Label at={{ x: b.x - 9, y: b.y + b.h / 2 + (detail ? -2 : 4) }} text={label} tone={tone} anchor="end" />}
          {detail && <Label at={{ x: b.x - 9, y: b.y + b.h / 2 + (label ? 12 : 4) }} text={detail} kind="num" tone="muted" anchor="end" />}
        </g>
      );
    case "right":
      return (
        <g>
          {label && <Label at={{ x: b.x + b.w + 9, y: b.y + b.h / 2 + (detail ? -2 : 4) }} text={label} tone={tone} />}
          {detail && <Label at={{ x: b.x + b.w + 9, y: b.y + b.h / 2 + (label ? 12 : 4) }} text={detail} kind="num" tone="muted" />}
        </g>
      );
  }
}

export const fade = (faded?: boolean) => (faded ? 0.28 : 1);
