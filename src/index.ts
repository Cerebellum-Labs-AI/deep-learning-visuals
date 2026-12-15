// deep-learning-visuals: composable, slightly hand-drawn diagrams. See AGENTS.md for how the
// layers fit together and how to add to them.

export * from "./layout";
export * from "./theme";
export { hash, rng } from "./sketch/rng";
export * from "./sketch/primitives";
export { Figure, type FigureProps } from "./sketch/Figure";
export { Steps, type Step } from "./controls/Steps";
export { Player } from "./controls/Player";

export { PartLabel, type PartProps } from "./parts/part";
export { Cells, type CellMark, type CellsProps } from "./parts/Cells";
export { Hbm, L2Cache, Registers, SharedMemory, Store } from "./parts/memory";
export type { SmPiece, SmProps } from "./parts/compute";
export { CudaCores, LaunchGrid, Sm, SmArray, TensorCore, ThreadBlock, Threads, Warp, WarpScheduler } from "./parts/compute";
export { Flow, Matrix } from "./parts/data";
export { Timeline, TokenRow, type Arrival, type TimelineProps, type Token } from "./parts/tokens";

export type { Axis, LegendItem, Note, Ref } from "./charts/frame";
export { Legend, niceTicks } from "./charts/frame";
export { BarChart, type BarChartProps, type BarSeries } from "./charts/BarChart";
export { LineChart, type LineChartProps, type LineSeries } from "./charts/LineChart";
export { Table, tableHeight, type Cell, type Column, type TableProps } from "./charts/Table";
export { BarFigure, LineFigure, TableFigure } from "./charts/figures";

export { NextToken } from "./figures/NextToken";
export { VectorAdd } from "./figures/VectorAdd";
export { H100Map } from "./figures/H100Map";
export { MemoryLadder } from "./figures/MemoryLadder";
export { KernelAnatomy } from "./figures/KernelAnatomy";
export { Coalescing } from "./figures/Coalescing";
export { MatmulTiling } from "./figures/MatmulTiling";
export { FusedSoftmax } from "./figures/FusedSoftmax";
export { SpeculativeDecoding, type SpecPass } from "./figures/SpeculativeDecoding";
export { StreamTargets } from "./figures/StreamTargets";
export { Precision, type BitFormat } from "./figures/Precision";
export { PrefixCache } from "./figures/PrefixCache";
