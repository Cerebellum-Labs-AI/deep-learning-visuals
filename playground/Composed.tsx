import { box, edge, Figure, Flow, Hbm, Label, Registers, SharedMemory, TensorCore } from "../src";

/** Not a figure from any post: a check that parts from different layers sit together in one drawing. */
export function Composed() {
  const hbm = box(30, 40, 120, 120);
  const smem = box(250, 70, 200, 60);
  const regs = box(540, 60, 150, 26);
  const tc = box(580, 116, 70, 50);
  return (
    <Figure height={200} alt="HBM feeding shared memory, feeding registers and a tensor core." caption="Parts composed by hand: each one only needs a box.">
      <Hbm box={hbm} detail="80 GB" />
      <SharedMemory box={smem} detail="227 KB" rows={3} cols={12} cell={(r, c) => (r === 1 && c > 2 && c < 9 ? { mark: "hatch" } : undefined)} />
      <Registers box={regs} cell={(_, c) => (c < 3 ? "green" : undefined)} />
      <TensorCore box={tc} />
      <Flow from={edge(hbm, "right", 0.5, 8)} to={edge(smem, "left", 0.5, 8)} label="slow" speed="slow" />
      <Flow from={edge(smem, "right", 0.5, 8)} to={edge(regs, "left", 0.5, 8)} label="fast" speed="fast" />
      <Label at={{ x: 250, y: 170 }} text="a tile, cached close to the arithmetic" kind="note" />
    </Figure>
  );
}
