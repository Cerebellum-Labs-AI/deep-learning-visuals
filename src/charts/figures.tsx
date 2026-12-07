import type { ReactNode } from "react";
import { box } from "../layout";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Label } from "../sketch/primitives";
import { BarChart, type BarChartProps } from "./BarChart";
import { format } from "./frame";
import { LineChart, type LineChartProps } from "./LineChart";
import { Table, tableHeight, type TableProps } from "./Table";

// Charts as finished figures: a post passes its data and gets the sheet, title and caption with
// it. To put a chart beside other parts in one drawing, use BarChart, LineChart and Table directly.

type Sheet = {
  /** A line above the chart saying what it shows. */
  title?: string;
  /** Height of the whole drawing, in the figure's units. */
  height?: number;
  caption?: ReactNode;
  theme?: FigureProps["theme"];
  /** For screen readers. Left out, it is written from the title and the data. */
  alt?: string;
};

const flat = (s: string | string[]) => (Array.isArray(s) ? s.join(" ") : s);

function Titled({ title, height, children, ...figure }: Sheet & { height: number; alt: string; children: (top: number) => ReactNode }) {
  const top = title ? 44 : 16;
  return (
    <Figure height={height} {...figure}>
      {title && <Label at={{ x: 24, y: 28 }} text={title} kind="title" size={14} />}
      {children(top)}
    </Figure>
  );
}

export function BarFigure({ title, height = 320, caption, theme, alt, ...chart }: Sheet & Omit<BarChartProps, "box">) {
  const said =
    alt ??
    `${title ? `${title}. ` : ""}Bar chart. ${chart.categories
      .map((c, i) => `${flat(c)}: ${chart.series.map((s) => `${s.name ? `${s.name} ` : ""}${s.values[i] === null ? "not measured" : format(s.values[i]!, { unit: chart.y?.unit })}`).join(", ")}`)
      .join("; ")}.${chart.refs?.length ? ` ${chart.refs.map((r) => `${r.label ?? "Reference"}: ${format(r.value, { unit: chart.y?.unit })}`).join("; ")}.` : ""}`;
  return (
    <Titled title={title} height={height} caption={caption} theme={theme} alt={said}>
      {(top) => <BarChart box={box(20, top, 680, height - top - 14)} {...chart} />}
    </Titled>
  );
}

export function LineFigure({ title, height = 320, caption, theme, alt, ...chart }: Sheet & Omit<LineChartProps, "box">) {
  const said =
    alt ??
    `${title ? `${title}. ` : ""}Line chart${chart.x?.label ? ` against ${chart.x.label}` : ""}. ${chart.series
      .map((s) => {
        const p = s.points.filter((q): q is [number, number] => q !== null);
        const few = p.length <= 8 ? p : [p[0], p[p.length - 1]];
        return `${s.name ?? "Series"}: ${few.map(([px, py]) => `${format(py, { unit: chart.y?.unit })} at ${format(px, { unit: chart.x?.unit })}`).join(p.length <= 8 ? ", " : " rising to ")}`;
      })
      .join("; ")}.`;
  return (
    <Titled title={title} height={height} caption={caption} theme={theme} alt={said}>
      {(top) => <LineChart box={box(20, top, 680, height - top - 10)} {...chart} />}
    </Titled>
  );
}

export function TableFigure({ title, height, caption, theme, alt, ...table }: Sheet & Omit<TableProps, "box">) {
  const top = title ? 50 : 22;
  const h = height ?? top + tableHeight(table.columns, table.rows) + 14;
  const said = alt ?? `${title ? `${title}. ` : ""}Table. Columns: ${table.columns.map((c) => flat(c.head)).join(", ")}. ${table.rows.map((r) => r.map(flat).join(", ")).join("; ")}.`;
  return (
    <Titled title={title} height={h} caption={caption} theme={theme} alt={said}>
      {() => <Table box={box(24, top, 672, h - top - 14)} {...table} />}
    </Titled>
  );
}
