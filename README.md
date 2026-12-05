# deep-learning-visuals

Composable, slightly hand-drawn diagrams of GPUs, kernels and deep learning systems. React components that draw SVG,
in ink, forest green and dark brown.

```tsx
import { box, edge, Figure, Flow, Hbm, SharedMemory } from "deep-learning-visuals";

const hbm = box(30, 40, 120, 120);
const shared = box(250, 70, 200, 60);

<Figure height={200} alt="HBM feeding shared memory.">
  <Hbm box={hbm} detail="80 GB" />
  <SharedMemory box={shared} detail="227 KB" />
  <Flow from={edge(hbm, "right", 0.5, 8)} to={edge(shared, "left", 0.5, 8)} />
</Figure>;
```

Every part takes a `box` and draws inside it, so any parts can share a figure. Finished figures (`H100Map`,
`MemoryLadder`, `KernelAnatomy`, `Coalescing`, `MatmulTiling`, `FusedSoftmax`) are built from the same parts.

```bash
npm install
npm run dev
```

How the library is organised, its style rules, and how to add to it or use it from a site: [AGENTS.md](AGENTS.md).
