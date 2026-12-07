import { type Box, inset } from "../layout";
import { Label, Rect } from "../sketch/primitives";
import type { Tone } from "../theme";
import { type Axis, format, Legend, type Ref, refItems, RefLine, resolve, scale, XAxis, YAxis } from "./frame";

export type BarSeries = {
  /** Shown in the legend. Leave it out for a chart with one series. */
  name?: string;
  tone?: Tone;
  /** One value per category; null leaves a gap (not measured). */
  values: (number | null)[];
  /** Text to write above each bar in place of its number. */
  valueLabels?: (string | null)[];
  /** Hatch the bars, to set one series apart without another colour. */
  hatch?: boolean;
};

export type BarChartProps = {
  box: Box;
  /** The groups along the bottom. An array gives a label of several lines. */
  categories: (string | string[])[];
  series: BarSeries[];
  /** With one series: a tone for each bar, to pick out the bar the chart is about. */
  tones?: Tone[];
  /** With one series: which bars to hatch. */
  hatched?: boolean[];
  y?: Axis;
  refs?: Ref[];
  /** Write each bar's value above it. On by default. */
  values?: boolean;
  seed?: number;
};

/** Vertical bars, one group per category. Bars start at zero, always. */
export function BarChart({ box: b, categories, series, tones, hatched, y: yAxis, refs = [], values = true, seed }: BarChartProps) {
  const named = series.filter((s) => s.name);
  const labelLines = Math.max(...categories.map((c) => (Array.isArray(c) ? c.length : 1)));
  const plot = inset(b, [named.length || refs.some((r) => r.label) ? 30 : 14, 6, labelLines * 14 + 10, yAxis?.label ? 58 : 44]);
  const all = series.flatMap((s) => s.values.filter((v): v is number => v !== null)).concat(refs.map((r) => r.value));
  const axis = resolve(yAxis, all, true);
  const y = scale(axis.min, axis.max, plot.y + plot.h, plot.y);
  const band = plot.w / categories.length;
  const gap = series.length > 1 ? 5 : 0;
  const groupW = Math.min(band * 0.68, series.length * 62 + (series.length - 1) * gap);
  const barW = (groupW - gap * (series.length - 1)) / series.length;
  const valueDigits = all.some((v) => Math.abs(v) < 10 && !Number.isInteger(v * 10)) ? 2 : 1;
  return (
    <g>
      <YAxis plot={plot} axis={axis} y={y} />
      {refs.map((r, i) => (
        <RefLine key={i} plot={plot} at={y(r.value)} item={r} />
      ))}
      {categories.map((cat, c) => {
        const x0 = plot.x + band * c + (band - groupW) / 2;
        return (
          <g key={c}>
            {series.map((s, i) => {
              const v = s.values[c];
              if (v === null || v === undefined) return null;
              const tone = (series.length === 1 ? tones?.[c] : undefined) ?? s.tone ?? "ink";
              const x = x0 + i * (barW + gap);
              const top = y(v);
              const h = plot.y + plot.h - top;
              return (
                <g key={i}>
                  {h > 1.5 && <Rect box={{ x, y: top, w: barW, h }} tone={tone} fill="wash" hatch={s.hatch || (series.length === 1 && hatched?.[c])} hatchGap={5} weight={1.5} seed={seed} />}
                  {values && <Label at={{ x: x + barW / 2, y: top - 6 }} text={s.valueLabels?.[c] ?? format(v, { unit: axis.unit, digits: axis.digits ?? (Number.isInteger(v) ? 0 : valueDigits) })} kind="num" size={barW < 34 ? 10 : 11.5} tone={tone} anchor="middle" />}
                </g>
              );
            })}
            <Label at={{ x: plot.x + band * (c + 0.5), y: plot.y + plot.h + 17 }} text={cat} anchor="middle" />
          </g>
        );
      })}
      <XAxis plot={plot} />
      <Legend at={{ x: plot.x + 4, y: b.y + 12 }} items={[...named.map((s) => ({ name: s.name!, tone: s.tone, hatch: s.hatch, mark: "bar" as const })), ...refItems(refs, axis.unit)]} />
    </g>
  );
}
