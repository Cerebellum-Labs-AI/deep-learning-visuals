# deep-learning-visuals

Diagrams of GPUs, kernels and deep learning systems, as React components that draw SVG. They are used in posts on
the Cerebellum blog and are meant to be reused: a new post should mostly compose parts that already exist here, and
add the ones it lacks.

## How it is built

Four layers. Each only uses the ones above it.

| Layer | Folder | What is in it |
|---|---|---|
| Marks | `src/sketch` | `Figure`, `Line`, `Polyline`, `Rect`, `Dot`, `Hatch`, `Arrow`, `Label`, `Code`, `Dim`, `Callout`. The drawn look lives here and nowhere else. |
| Parts | `src/parts` | One real thing each: `Hbm`, `L2Cache`, `SharedMemory`, `Registers`, `TensorCore`, `CudaCores`, `Sm`, `Warp`, `ThreadBlock`, `Matrix`, `Flow`, and so on. |
| Charts | `src/charts` | Data, not things: `BarChart`, `LineChart`, `Table`, and the same as finished figures, `BarFigure`, `LineFigure`, `TableFigure`. |
| Figures | `src/figures` | A finished drawing for a post, composed from parts: `H100Map`, `MatmulTiling`, `FusedSoftmax`. |

`src/layout.ts` has the box arithmetic (`box`, `inset`, `rows`, `cols`, `grid`, `edge`) and `src/theme.ts` the palette.
Everything public is exported from `src/index.ts`.

## Rules for parts

- A part takes a `box` (`{x, y, w, h}`) and draws inside it. That is what makes parts composable: a figure splits
  its space into boxes and hands them out. A part never positions itself.
- A part accepts `PartProps` (`label`, `detail`, `labelAt`, `faded`, `bold`, `seed`) and has a default label.
- A part draws only with marks from `src/sketch`. No raw `<path>` with its own wobble, no new colours.
- Parts and marks hold no state and use no hooks, so they render on the server. Only figures with controls are
  client components (`"use client"` on the first line).
- A part that contains other parts (`Sm` holds `SharedMemory`, `Registers`, `TensorCore`) builds them from the
  exported parts, so the pieces look the same alone and together.

## Charts

- A chart is a part: `BarChart`, `LineChart` and `Table` take a `box`, so they sit beside other parts in a drawing.
  `BarFigure`, `LineFigure` and `TableFigure` wrap one chart in its own sheet with a title and caption; a post
  passes its data as props and nothing else.
- The post owns the data. Chart components hold no numbers of their own.
- Colour is a prop: every series, bar, reference line and highlighted row takes a `tone` (`ink`, `muted`, `green`,
  `brown`). Ink is the default, so a chart is black and white until a tone is asked for. The actual colours are the
  `--dlv-*` variables, which a site can override.
- In a chart a tone names a series, not memory or compute. Keep one tone for one thing through a whole post (the
  trained model is always green, say), and use `hatch` and `dashed` before reaching for a second tone.
- Bars start at zero. Axes say their unit. Write the value on the bar when there are few enough to read.
- Text in a chart does not wrap: pass an array for a label or table cell of several lines.
- If the `alt` is left out it is written from the title and the data, numbers included.

## Style

- **Slightly hand-drawn, still exact.** Strokes bow a little and overshoot their corners; positions, sizes and
  counts are true. If a figure says 132 SMs, it draws 132.
- **Colour has one meaning each, in every figure:** green is memory and the data in it; brown is compute and the
  threads doing it; ink is structure and labels; muted is secondary text. Do not add colours. Emphasis comes from
  `bold`, hatching and `faded`, not from a new hue.
- **Text has three voices:** `label` (sans, names of things), `num` (mono, sizes, rates and code names), `note`
  (serif italic, the author's aside). Asides are short.
- The wobble is seeded from each shape's geometry (`src/sketch/rng.ts`), so a figure is drawn identically on the
  server and in the browser. Never call `Math.random()`.
- Figures are 720 units wide, the width of a text column, so type sizes are real pixel sizes on a desktop.
- Dark is the default theme because the blog is dark; every figure must also read in `theme="light"`.
- Motion is only for data moving (`Flow`) and for fading parts between steps. It stops under `prefers-reduced-motion`.

## Facts

Every number in a figure needs a source, named in a comment beside it or in the post that uses it. Prefer vendor
documentation; say which GPU a number belongs to. When sources disagree, use the vendor's current figure.

## Working on it

```bash
npm install
npm run dev        # the playground: every figure, both themes, at http://localhost:5199
npm run shots      # with the playground running: saves a picture of each figure and step to playground/shots
npm run typecheck
```

Look at the pictures before you say a figure is done: check both themes, every step, and that no label overlaps
another or leaves the frame. Add each new figure to the list in `playground/main.tsx`.

## Adding a figure

1. Compose it from existing parts in `src/figures/<Name>.tsx`. If a part is missing, add the part first, in
   `src/parts`, general enough for the next figure too.
2. Give it `caption` and `theme` props (and `notes` if it has steps, so a post can supply its own wording), and write an `alt` that says what the drawing shows, numbers included.
3. Export it from `src/index.ts` and add it to the playground.

## Using it from a site

The package ships its TypeScript source; there is no build step. Depend on a commit by its tarball, which installs
anywhere without git or SSH, and let the site compile it:

```json
"deep-learning-visuals": "https://codeload.github.com/Cerebellum-Labs-AI/deep-learning-visuals/tar.gz/<commit>"
```

In Next.js add `transpilePackages: ["deep-learning-visuals"]` to the config. To try a local change in a site before
pushing, run `npm install /path/to/deep-learning-visuals` there, and put the pinned line back before committing.
After pushing here, install the new commit in the site with
`npm install "deep-learning-visuals@https://codeload.github.com/Cerebellum-Labs-AI/deep-learning-visuals/tar.gz/<commit>"`.

A site can restyle figures by setting the `--dlv-*` variables on `.dlv` (see `src/theme.ts`), for instance
`--dlv-font-note` to its own serif.
