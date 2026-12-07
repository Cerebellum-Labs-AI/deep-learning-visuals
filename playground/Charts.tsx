import type { ReactNode } from "react";
import { BarFigure, LineFigure, TableFigure } from "../src";

// The charts, with made-up numbers: one of each kind and the options that change how they draw.

const curve: [number, number][] = Array.from({ length: 30 }, (_, i) => [i, 0.35 + 0.25 * (1 - Math.exp(-i / 9)) + 0.03 * Math.sin(i * 1.7)]);

export const charts: [string, ReactNode][] = [
  [
    "BarFigure",
    <BarFigure
      title="One series, a tone per bar"
      categories={["Baseline", ["Ours", "(trained)"], "Reference"]}
      series={[{ values: [26.5, 59.8, 69] }]}
      tones={["ink", "green", "brown"]}
      hatched={[false, true, false]}
      y={{ max: 100, unit: "%", ticks: [0, 25, 50, 75, 100] }}
      caption="A bar chart with one series."
    />,
  ],
  [
    "BarFigureGrouped",
    <BarFigure
      title="Two series and a reference line"
      categories={["First attempt", "One revision", "Two revisions"]}
      series={[
        { name: "Before", tone: "ink", values: [26.5, 44, 57.8] },
        { name: "After", tone: "green", hatch: true, values: [59.8, 73.3, null] },
      ]}
      refs={[{ value: 69, label: "Reference", tone: "brown" }]}
      y={{ max: 100, unit: "%", ticks: [0, 25, 50, 75, 100], label: "Tasks solved" }}
    />,
  ],
  [
    "LineFigure",
    <LineFigure
      title="Two short series with labels, and a note"
      series={[
        { name: "With feedback", tone: "green", points: [[1, 38.8], [1.61, 56.1], [2.05, 67.7]], labels: true },
        { name: "Sampling more", tone: "ink", dashed: true, points: [[1, 38.8], [2, 52.6], [4, 62.8], [8, 68]], labels: "last" },
      ]}
      x={{ min: 1, max: 8, ticks: [1, 2, 3, 4, 5, 6, 7, 8], label: "Attempts used" }}
      y={{ min: 0, max: 100, unit: "%", ticks: [0, 25, 50, 75, 100] }}
      notes={[{ at: [4.6, 40], to: [2.1, 65], text: ["two attempts do", "the work of eight"], bend: -10 }]}
    />,
  ],
  [
    "LineFigureLong",
    <LineFigure
      title="A long series, a broken line, a reference"
      series={[
        { name: "Every round", tone: "brown", points: curve },
        { name: "Checked", tone: "green", points: [[0, 0.28], [6, 0.38], [12, 0.42], null, [18, 0.43], [24, 0.53], [30, 0.54]], labels: "ends" },
      ]}
      refs={[{ value: 0.26, label: "Untrained" }]}
      x={{ min: 0, max: 30, ticks: [0, 6, 12, 18, 24, 30], label: "Round" }}
      y={{ min: 0, max: 0.8 }}
    />,
  ],
  [
    "TableFigure",
    <TableFigure
      title="A table with one row picked out"
      columns={[
        { head: "Model", width: 2 },
        { head: "Base", width: 2, kind: "label" },
        { head: ["Score", "(Level 2)"], align: "end" },
        { head: "Hybrid", align: "end" },
      ]}
      rows={[
        ["First", "7B", "92%", "allowed"],
        [["Second", "two lines"], "8B", "19%", "forbidden"],
        ["Ours", "26B", "60%", "forbidden"],
      ]}
      highlight={[2]}
    />,
  ],
];
