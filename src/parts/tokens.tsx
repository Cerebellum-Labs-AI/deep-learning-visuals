import { cols } from "../layout";
import { Label, Line, Rect } from "../sketch/primitives";
import type { Tone } from "../theme";
import { fade, PartLabel, type PartProps } from "./part";

// Text as a model sees and makes it: a row of tokens, and the moments they reach the reader.

/** How one token is drawn. "kept" is tinted, "dropped" is hatched and struck, "guess" is a dashed outline. */
export type Token = { text: string; tone?: Tone; mark?: "plain" | "kept" | "dropped" | "guess"; faded?: boolean };

/** A row of tokens, one cell each, in the order they are read. */
export function TokenRow({ box: b, tokens, label = null, detail, labelAt, faded, bold, seed, gap = 4, size = 11.5 }: PartProps & { tokens: (Token | string)[]; gap?: number; size?: number }) {
  const cells = cols(b, tokens.length, gap);
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      {tokens.map((t, i) => {
        const tok: Token = typeof t === "string" ? { text: t } : t;
        const c = cells[i];
        const tone = tok.tone ?? (tok.mark === "kept" ? "green" : tok.mark === "dropped" ? "brown" : "ink");
        return (
          <g key={i} opacity={tok.faded ? 0.4 : 1}>
            <Rect box={c} tone={tone} fill={tok.mark === "kept" ? "wash" : "paper"} hatch={tok.mark === "dropped"} hatchGap={5} dashed={tok.mark === "guess"} weight={bold ? 1.9 : 1.3} seed={(seed ?? 0) + i} />
            <Label at={{ x: c.x + c.w / 2, y: c.y + c.h / 2 + size * 0.36 }} text={tok.text} kind="num" size={size} tone={tone} anchor="middle" halo={tok.mark === "dropped"} />
            {tok.mark === "dropped" && <Line from={{ x: c.x + 5, y: c.y + c.h / 2 }} to={{ x: c.x + c.w - 5, y: c.y + c.h / 2 }} tone={tone} weight={1.2} seed={i} />}
          </g>
        );
      })}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}

/** One arrival on a timeline: `n` tokens that reach the reader together at time `t`. */
export type Arrival = { t: number; n?: number };

export type TimelineProps = PartProps & {
  /** When tokens arrive, in the axis unit. */
  arrivals: Arrival[];
  /** The span of time the box covers. */
  from?: number;
  to: number;
  tone?: Tone;
  /** Tick values written under the line. */
  ticks?: number[];
  unit?: string;
  /** Height of the mark for one token; several tokens arriving together stack. */
  tick?: number;
};

/** Tokens arriving over time: a mark at each arrival, taller when several tokens land at once. */
export function Timeline({ box: b, arrivals, from = 0, to, tone = "green", ticks = [], unit = "", tick = 7, label = null, detail, labelAt = "left", faded, seed }: TimelineProps) {
  const x = (t: number) => b.x + ((t - from) / (to - from)) * b.w;
  const base = b.y + b.h;
  return (
    <g opacity={fade(faded)} className="dlv-fade">
      <Line from={{ x: b.x, y: base }} to={{ x: b.x + b.w, y: base }} tone="muted" weight={1} seed={seed} />
      {arrivals
        .filter((a) => a.t >= from && a.t <= to)
        .map((a, i) => (
          <Line key={i} from={{ x: x(a.t), y: base }} to={{ x: x(a.t), y: base - Math.min(b.h, tick * (a.n ?? 1)) }} tone={tone} weight={1.6} wobble={0.4} seed={i} />
        ))}
      {ticks.map((t) => (
        <g key={t}>
          <Line from={{ x: x(t), y: base }} to={{ x: x(t), y: base + 4 }} tone="muted" weight={1} />
          <Label at={{ x: x(t), y: base + 16 }} text={`${t}${unit}`} kind="num" tone="muted" anchor="middle" />
        </g>
      ))}
      <PartLabel box={b} label={label} detail={detail} labelAt={labelAt} />
    </g>
  );
}
