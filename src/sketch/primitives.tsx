import type { ReactNode } from "react";
import type { Box, Point } from "../layout";
import { stroke, wash, type Tone } from "../theme";
import { circlePath, curvePath, hatchPath, linePath, polyPath, rectPath } from "./path";
import { hash, rng } from "./rng";

// The marks every part is drawn with. They render plain SVG and hold no state, so they work
// in server and client components alike.

type Common = {
  tone?: Tone;
  /** Stroke width in px. */
  weight?: number;
  opacity?: number;
  /** Change this to get a differently drawn copy of the same shape. */
  seed?: number;
  className?: string;
};

export function Line({ from, to, tone = "ink", weight = 1.3, opacity, seed, dashed, wobble = 1, className }: Common & { from: Point; to: Point; dashed?: boolean; wobble?: number }) {
  const r = rng(hash(from.x, from.y, to.x, to.y, seed));
  return (
    <path
      className={`dlv-s ${className ?? ""}`}
      d={linePath(from.x, from.y, to.x, to.y, r, { wobble })}
      stroke={stroke[tone]}
      strokeWidth={weight}
      strokeDasharray={dashed ? "4 4" : undefined}
      opacity={opacity}
    />
  );
}

/** One stroke through several points, for a curve on a chart or a path that turns corners. */
export function Polyline({ points, tone = "ink", weight = 1.6, opacity, seed, dashed, wobble = 1, className }: Common & { points: Point[]; dashed?: boolean; wobble?: number }) {
  if (points.length < 2) return null;
  const r = rng(hash(points[0].x, points[0].y, points[points.length - 1].x, points[points.length - 1].y, points.length, seed));
  return (
    <path
      className={`dlv-s ${className ?? ""}`}
      d={polyPath(points.map((p) => [p.x, p.y]), r, wobble)}
      stroke={stroke[tone]}
      strokeWidth={weight}
      strokeDasharray={dashed ? "5 5" : undefined}
      opacity={opacity}
    />
  );
}

/** A small drawn circle: a point on a chart. "paper" leaves it open, "solid" fills it in its tone. */
export function Dot({ at, radius = 3.4, tone = "ink", weight = 1.4, opacity, seed, fill = "paper" }: Common & { at: Point; radius?: number; fill?: "paper" | "solid" | "none" }) {
  const r = rng(hash(at.x, at.y, radius, seed));
  return <path className="dlv-s" d={circlePath(at.x, at.y, radius, r)} stroke={stroke[tone]} strokeWidth={weight} opacity={opacity} style={{ fill: fill === "paper" ? "var(--dlv-paper)" : fill === "solid" ? stroke[tone] : "none" }} />;
}

export type Fill = "none" | "paper" | "wash";

export function Hatch({ box: b, tone = "green", gap = 6, weight = 0.9, opacity = 0.8, seed }: Common & { box: Box; gap?: number }) {
  const r = rng(hash(b.x, b.y, b.w, b.h, gap, seed, "hatch"));
  return <path className="dlv-s" d={hatchPath(b.x, b.y, b.w, b.h, r, gap)} stroke={stroke[tone]} strokeWidth={weight} opacity={opacity} />;
}

export type RectProps = Common & {
  box: Box;
  /** "paper" hides what is behind the box; "wash" tints it in the box's tone. */
  fill?: Fill;
  /** Hatch the inside, in the box's tone or another. A number sets the spacing in px. */
  hatch?: boolean | Tone;
  hatchGap?: number;
  /** Draw the outline twice, for the one thing a figure is about. */
  bold?: boolean;
  dashed?: boolean;
};

export function Rect({ box: b, tone = "ink", weight = 1.3, opacity, seed, fill = "none", hatch, hatchGap, bold, dashed, className }: RectProps) {
  const r = rng(hash(b.x, b.y, b.w, b.h, seed));
  const small = Math.min(b.w, b.h) < 14;
  const d = rectPath(b.x, b.y, b.w, b.h, r, { wobble: small ? 0.5 : 1 });
  const hatchTone = hatch === true ? tone : hatch || undefined;
  return (
    <g opacity={opacity} className={className}>
      {fill !== "none" && <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={fill === "paper" ? "var(--dlv-paper)" : wash[tone]} />}
      {hatchTone && <Hatch box={b} tone={hatchTone} gap={hatchGap} seed={seed} />}
      <path className="dlv-s" d={d} stroke={stroke[tone]} strokeWidth={weight} strokeDasharray={dashed ? "4 4" : undefined} />
      {bold && <path className="dlv-s" d={rectPath(b.x, b.y, b.w, b.h, r)} stroke={stroke[tone]} strokeWidth={weight * 0.8} opacity={0.75} />}
    </g>
  );
}

export type ArrowProps = Common & {
  from: Point;
  to: Point;
  /** Sideways offset of the middle of the arrow, in px. 0 is straight. */
  bend?: number;
  head?: "end" | "both" | "none";
  /** Animate the stroke as moving data. */
  flow?: boolean | "slow" | "fast";
  dashed?: boolean;
};

function headPath(tip: Point, fromX: number, fromY: number, size: number, r: () => number): string {
  const a = Math.atan2(tip.y - fromY, tip.x - fromX);
  const wing = (da: number) => {
    const k = size * (0.9 + r() * 0.25);
    return `M${(tip.x - Math.cos(a + da) * k).toFixed(1)} ${(tip.y - Math.sin(a + da) * k).toFixed(1)}L${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`;
  };
  return wing(0.42) + wing(-0.42);
}

export function Arrow({ from, to, tone = "ink", weight = 1.3, opacity, seed, bend = 0, head = "end", flow, dashed }: ArrowProps) {
  const r = rng(hash(from.x, from.y, to.x, to.y, bend, seed));
  const d = bend ? curvePath(from.x, from.y, to.x, to.y, bend, r) : linePath(from.x, from.y, to.x, to.y, r);
  // where the curve comes from as it reaches each end, so the head points along it
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const mid = { x: (from.x + to.x) / 2 - ((to.y - from.y) / len) * bend * 2, y: (from.y + to.y) / 2 + ((to.x - from.x) / len) * bend * 2 };
  const size = Math.max(5, Math.min(9, weight * 3.6));
  const heads = (head === "none" ? "" : headPath(to, mid.x, mid.y, size, r)) + (head === "both" ? headPath(from, mid.x, mid.y, size, r) : "");
  return (
    <g opacity={opacity}>
      <path
        className={`dlv-s ${flow ? "dlv-flow" : ""}`}
        data-speed={typeof flow === "string" ? flow : undefined}
        d={d}
        stroke={stroke[tone]}
        strokeWidth={weight}
        strokeDasharray={dashed && !flow ? "4 4" : undefined}
      />
      {heads && <path className="dlv-s" d={heads} stroke={stroke[tone]} strokeWidth={weight} />}
    </g>
  );
}

export type LabelKind = "label" | "note" | "num" | "title";

const kinds: Record<LabelKind, { size: number; weight: number; cls?: string; spacing?: string }> = {
  title: { size: 13, weight: 650, spacing: "0.01em" },
  label: { size: 11.5, weight: 600, spacing: "0.02em" },
  note: { size: 14.5, weight: 400, cls: "dlv-note" },
  num: { size: 10.5, weight: 500, cls: "dlv-num" },
};

export type LabelProps = {
  at: Point;
  /** One line, or several. */
  text: ReactNode | ReactNode[];
  kind?: LabelKind;
  tone?: Tone;
  anchor?: "start" | "middle" | "end";
  size?: number;
  opacity?: number;
  /** Rotate around `at`, in degrees. */
  rotate?: number;
  /** Outline the text in the paper colour, so it stays readable over lines. */
  halo?: boolean;
};

export function Label({ at, text, kind = "label", tone = "ink", anchor = "start", size, opacity, rotate, halo }: LabelProps) {
  const k = kinds[kind];
  const fs = size ?? k.size;
  const lines = Array.isArray(text) ? text : [text];
  return (
    <text
      x={at.x}
      y={at.y}
      className={k.cls}
      textAnchor={anchor}
      fontSize={fs}
      fontWeight={k.weight}
      letterSpacing={k.spacing}
      opacity={opacity}
      transform={rotate ? `rotate(${rotate} ${at.x} ${at.y})` : undefined}
      style={halo ? { fill: stroke[tone], stroke: "var(--dlv-paper)", strokeWidth: 4, strokeLinejoin: "round", paintOrder: "stroke" } : { fill: stroke[tone] }}
    >
      {lines.map((line, i) => (
        <tspan key={i} x={at.x} dy={i === 0 ? 0 : fs * 1.25}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** Lines of code, set in the mono face with their spacing kept. `faded` picks lines to hold back. */
export function Code({ at, lines, size = 10.5, tone = "ink", faded, opacity }: { at: Point; lines: string[]; size?: number; tone?: Tone; faded?: (line: number) => boolean; opacity?: number }) {
  return (
    <g opacity={opacity} className="dlv-fade">
      {lines.map((line, i) => (
        <text key={i} x={at.x} y={at.y + i * size * 1.5} className="dlv-num" fontSize={size} fontWeight={500} opacity={faded?.(i) ? 0.45 : 1} style={{ fill: stroke[tone], whiteSpace: "pre" }}>
          {line}
        </text>
      ))}
    </g>
  );
}

/** A dimension line: ticks at both ends and a label in the middle, as on a drawing. */
export function Dim({ from, to, text, tone = "muted", offset = 0, kind = "num" }: { from: Point; to: Point; text: ReactNode; tone?: Tone; offset?: number; kind?: LabelKind }) {
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const nx = -(to.y - from.y) / len;
  const ny = (to.x - from.x) / len;
  const a = { x: from.x + nx * offset, y: from.y + ny * offset };
  const b = { x: to.x + nx * offset, y: to.y + ny * offset };
  const tick = (p: Point) => <Line from={{ x: p.x - nx * 3.5, y: p.y - ny * 3.5 }} to={{ x: p.x + nx * 3.5, y: p.y + ny * 3.5 }} tone={tone} weight={1} />;
  const horizontal = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y);
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return (
    <g>
      <Line from={a} to={b} tone={tone} weight={1} />
      {tick(a)}
      {tick(b)}
      {horizontal ? (
        <Label at={{ x: mid.x, y: mid.y + (offset < 0 ? -6 : 14) }} text={text} kind={kind} tone={tone} anchor="middle" />
      ) : (
        <Label at={{ x: mid.x + (offset < 0 ? -7 : 7), y: mid.y + 3.5 }} text={text} kind={kind} tone={tone} anchor={offset < 0 ? "end" : "start"} />
      )}
    </g>
  );
}

/** A handwritten aside with a curved pointer to the thing it is about. */
export function Callout({
  at,
  to,
  text,
  tone = "ink",
  anchor = "start",
  bend = 8,
  from,
}: {
  at: Point;
  to: Point;
  text: ReactNode | ReactNode[];
  tone?: Tone;
  anchor?: "start" | "middle" | "end";
  bend?: number;
  /** Where the pointer leaves the text. By default, the side of the text the anchor is on. */
  from?: Point;
}) {
  const lines = Array.isArray(text) ? text.length : 1;
  const midY = at.y - 4 + (lines - 1) * 9;
  const tail = from ?? (anchor === "start" ? { x: at.x - 6, y: midY } : anchor === "end" ? { x: at.x + 6, y: midY } : { x: at.x, y: to.y > at.y ? at.y + 7 + (lines - 1) * 18 : at.y - 15 });
  return (
    <g>
      <Label at={at} text={text} kind="note" tone={tone} anchor={anchor} />
      <Arrow from={tail} to={to} tone={tone} weight={1} bend={bend} />
    </g>
  );
}
