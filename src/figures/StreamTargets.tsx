import type { ReactNode } from "react";
import { box } from "../layout";
import { Timeline, type Arrival } from "../parts/tokens";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Dim, Label, Line } from "../sketch/primitives";

/** A made-up stream: first token at 380 ms, then one every 20 ms, with one pause of 300 ms. */
const example: Arrival[] = [
  ...Array.from({ length: 16 }, (_, i) => ({ t: 380 + 20 * i })),
  ...Array.from({ length: 12 }, (_, i) => ({ t: 980 + 20 * i })),
];

/**
 * What a reader of a streamed answer feels, and so what a latency target has to bound: the wait for the first
 * token, the usual gap between tokens, and the longest pause. Each mark on the line is one token arriving.
 */
export function StreamTargets({
  arrivals = example,
  to = 1300,
  ttft = 500,
  gap = 30,
  stall = 250,
  ticks = [0, 250, 500, 750, 1000, 1250],
  caption,
  theme,
}: {
  arrivals?: Arrival[];
  /** The time the axis ends at, in ms. */
  to?: number;
  /** The three targets, in ms. */
  ttft?: number;
  gap?: number;
  stall?: number;
  ticks?: number[];
  caption?: ReactNode;
  theme?: FigureProps["theme"];
}) {
  const line = box(40, 96, 640, 36);
  const x = (t: number) => line.x + (t / to) * line.w;
  const ts = arrivals.map((a) => a.t).sort((a, b) => a - b);
  const first = ts[0];
  let worst = 1;
  for (let i = 2; i < ts.length; i++) if (ts[i] - ts[i - 1] > ts[worst] - ts[worst - 1]) worst = i;
  const pause = ts[worst] - ts[worst - 1];
  const usual = ts[1] - ts[0];
  const base = line.y + line.h;
  return (
    <Figure
      height={236}
      theme={theme}
      caption={caption}
      alt={`One streamed answer on a time axis from 0 to ${to} ms. The request is sent at 0 and the first token arrives at ${first} ms; the target for that wait is ${ttft} ms. Tokens then arrive about ${usual} ms apart; the target is ${gap} ms for 95% of gaps. One pause lasts ${pause} ms, which is ${pause > stall ? "over" : "within"} the ${stall} ms limit for any single gap.`}
    >
      <Label at={{ x: 24, y: 30 }} text="One streamed answer" kind="title" />
      <Label at={{ x: 182, y: 30 }} text="each mark is a token arriving" kind="num" tone="muted" />
      <Timeline box={line} arrivals={arrivals} to={to} ticks={ticks} unit=" ms" tick={22} />
      <Line from={{ x: x(0), y: base }} to={{ x: x(0), y: base - 30 }} tone="ink" weight={1.6} />
      <Label at={{ x: x(0) + 6, y: base - 22 }} text="request sent" kind="label" size={12} />

      <Dim from={{ x: x(0) + 2, y: 78 }} to={{ x: x(first) - 2, y: 78 }} text={`wait for the first token: ${first} ms`} tone="brown" />
      <Label at={{ x: x(first / 2), y: 58 }} text={`target: at most ${ttft} ms`} kind="note" tone="brown" anchor="middle" size={13} />

      <Dim from={{ x: x(ts[worst - 1]) + 2, y: 78 }} to={{ x: x(ts[worst]) - 2, y: 78 }} text={`a pause: ${pause} ms`} tone="brown" />
      <Label at={{ x: x((ts[worst - 1] + ts[worst]) / 2), y: 58 }} text={`limit: no gap over ${stall} ms`} kind="note" tone="brown" anchor="middle" size={13} />

      <Label at={{ x: x((first + ts[worst - 1]) / 2), y: 180 }} text={`steady stream: ${usual} ms apart`} kind="num" tone="green" anchor="middle" />
      <Label at={{ x: x((first + ts[worst - 1]) / 2), y: 200 }} text={`target: 95% of gaps at most ${gap} ms`} kind="note" tone="green" anchor="middle" size={13} />
      <Label at={{ x: 696, y: 224 }} text="a request counts only if it meets all three" kind="note" tone="muted" anchor="end" size={13} />
    </Figure>
  );
}
