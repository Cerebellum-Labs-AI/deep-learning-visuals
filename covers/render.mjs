// node covers/render.mjs <in.svg> <out.png>
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [src, out] = process.argv.slice(2);
const svg = readFileSync(src, "utf8");
const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
await p.setContent(`<body style="margin:0">${svg}</body>`);
await p.screenshot({ path: out });
await b.close();
