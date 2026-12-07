import { type Box, inset } from "../layout";
import { Callout, Dot, Label, Polyline } from "../sketch/primitives";
import type { Tone } from "../theme";
import { type Axis, format, Legend, type Note, type Ref, refItems, RefLine, resolve, scale, XAxis, YAxis } from "./frame";

export type LineSeries = {
  name?: string;
  tone?: Tone;
  /** [x, y] pairs in data units. A null breaks the line: what follows starts a new stroke. */
  points: ([number, number] | null)[];
  dashed?: boolean;
  /** Draw a circle at each point. On by default for short series, off for long ones. */
  dots?: boolean;
  /** Write the y value at every point, or only at the last. */
  labels?: boolean | "last" | "ends";
  /** Put the labels under the points, for the lower of two lines that run close. */
  labelsBelow?: boolean;
  weight?: number;
};

export type LineChartProps = {
  box: Box;
  series: LineSeries[];
  x?: Axis;
  y?: Axis;
  refs?: Ref[];
  notes?: Note[];
  seed?: number;
};

/** Lines through points, on two number axes. */
export function LineChart({ box: b, series, x: xAxis, y: yAxis, refs = [], notes = [], seed }: LineChartProps) {
  const named = series.filter((s) => s.name);
  const plot = inset(b, [named.length || refs.some((r) => r.label) ? 30 : 14, 14, xAxis?.label ? 44 : 26, yAxis?.label ? 58 : 44]);
  const pts = series.flatMap((s) => s.points.filter((p): p is [number, number] => p !== null));
  const ax = resolve(xAxis, pts.map((p) => p[0]), false);
  const ay = resolve(yAxis, pts.map((p) => p[1]).concat(refs.map((r) => r.value)), true);
  const x = scale(ax.min, ax.max, plot.x, plot.x + plot.w);
  const y = scale(ay.min, ay.max, plot.y + plot.h, plot.y);
  return (
    <g>
      <YAxis plot={plot} axis={ay} y={y} />
      <XAxis plot={plot} axis={ax} x={x} />
      {refs.map((r, i) => (
        <RefLine key={i} plot={plot} at={y(r.value)} item={r} />
      ))}
      {series.map((s, i) => {
        const tone = s.tone ?? "ink";
        // split at nulls into separate strokes
        const strokes: [number, number][][] = [[]];
        for (const p of s.points) p ? strokes[strokes.length - 1].push(p) : strokes.push([]);
        const real = strokes.flat();
        const dots = s.dots ?? real.length <= 12;
        return (
          <g key={i}>
            {strokes.map((st, k) => (
              <Polyline key={k} points={st.map(([px, py]) => ({ x: x(px), y: y(py) }))} tone={tone} weight={s.weight ?? 1.9} dashed={s.dashed} seed={(seed ?? 0) + i} wobble={st.length > 20 ? 0.5 : 1} />
            ))}
            {dots && real.map(([px, py], k) => <Dot key={k} at={{ x: x(px), y: y(py) }} tone={tone} seed={k} />)}
          </g>
        );
      })}
      {series.map((s, i) => {
        const tone = s.tone ?? "ink";
        const real = s.points.filter((p): p is [number, number] => p !== null);
        const labelled = (k: number) => s.labels === true || (s.labels === "last" && k === real.length - 1) || (s.labels === "ends" && (k === 0 || k === real.length - 1));
        return (
          <g key={i}>
            {real.map(([px, py], k) =>
              labelled(k) ? <Label key={k} at={{ x: x(px) + (k === 0 && x(px) - plot.x < 16 ? 7 : 0), y: y(py) + (s.labelsBelow || (k === 0 && x(px) - plot.x < 16) ? 18 : -10) }} text={format(py, { unit: ay.unit, digits: ay.digits })} kind="num" size={11} tone={tone} anchor={k === 0 && x(px) - plot.x < 16 ? "start" : "middle"} halo /> : null,
            )}
          </g>
        );
      })}
      {notes.map((nt, i) =>
        nt.to ? (
          <Callout key={i} at={{ x: x(nt.at[0]), y: y(nt.at[1]) }} to={{ x: x(nt.to[0]), y: y(nt.to[1]) }} text={nt.text} tone={nt.tone} anchor={nt.anchor} bend={nt.bend} />
        ) : (
          <Label key={i} at={{ x: x(nt.at[0]), y: y(nt.at[1]) }} text={nt.text} kind="note" tone={nt.tone} anchor={nt.anchor} />
        ),
      )}
      <Legend at={{ x: plot.x + 4, y: b.y + 12 }} items={[...named.map((s) => ({ name: s.name!, tone: s.tone, mark: s.dashed ? ("dashed" as const) : ("line" as const) })), ...refItems(refs, ay.unit)]} />
    </g>
  );
}
