// Export every figure on a page as a PNG (static) or a GIF (stepped), for places that cannot run the components.
//   node playground/export.mjs <url> <outDir> [name1,name2,...]
// Needs playwright, ffmpeg and python3 with Pillow. Frames are kept in <outDir>/frames.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const [url, out, nameList] = process.argv.slice(2);
if (!url || !out) throw new Error("usage: export.mjs <url> <outDir> [names]");
const names = nameList ? nameList.split(",") : [];
const frames = join(out, "frames");
mkdirSync(frames, { recursive: true });

const PAD = `
import sys
from PIL import Image
ims = [Image.open(p).convert("RGB") for p in sys.argv[1:]]
w = max(i.width for i in ims); h = max(i.height for i in ims)
m = 32  # a margin, so nothing touches the edge once it is out of the page
w += 2 * m + w % 2; h += 2 * m + h % 2
for p, im in zip(sys.argv[1:], ims):
    bg = Image.new("RGB", (w, h), im.getpixel((2, im.height - 3)))
    bg.paste(im, (m, m)); bg.save(p)
`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 1400 }, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: "networkidle" });
await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
const figures = await page.locator(".dlv").all();
const seconds = (text) => Math.min(10, Math.max(3, Math.round((text.trim().split(/\s+/).length / 4.5) * 10) / 10));

for (const [n, fig] of figures.entries()) {
  const name = names[n] ?? `figure-${String(n + 1).padStart(2, "0")}`;
  await fig.scrollIntoViewIfNeeded();
  const note = async () => ((await fig.locator(".dlv-step-note").count()) ? await fig.locator(".dlv-step-note").innerText() : "");
  const shots = [];
  const shoot = async (hold) => {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(500);
    const path = join(frames, `${name}-${String(shots.length + 1).padStart(2, "0")}.png`);
    await fig.screenshot({ path });
    shots.push({ path, hold: hold ?? seconds(await note()) });
  };
  const btn = (text) => fig.locator(".dlv-btn", { hasText: text });
  if (await btn("Play").count()) {
    await btn("Start over").click();
    await shoot(1.2);
    while (await btn("Next").isEnabled()) {
      await btn("Next").click();
      await shoot(1.2);
    }
    shots[shots.length - 1].hold = 4;
  } else {
    const buttons = await fig.locator(".dlv-btn").all();
    if (buttons.length === 0) await shoot(0);
    for (const b of buttons) {
      await b.click();
      await shoot();
    }
  }
  execFileSync("python3", ["-c", PAD, ...shots.map((s) => s.path)]);
  if (shots.length === 1) {
    execFileSync("cp", [shots[0].path, join(out, `${name}.png`)]);
    console.log(`${name}.png`);
    continue;
  }
  // every frame is one size by now; ffmpeg picks a single palette for the whole GIF
  const list = shots.map((s) => `file '${s.path}'\nduration ${s.hold}`).join("\n") + `\nfile '${shots[shots.length - 1].path}'\n`;
  const listPath = join(frames, `${name}.txt`);
  writeFileSync(listPath, list);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listPath, "-vf", "scale='min(1200,iw)':-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none", "-loop", "0", join(out, `${name}.gif`)]);
  console.log(`${name}.gif  ${shots.length} frames, ${shots.reduce((t, s) => t + s.hold, 0).toFixed(0)} s`);
}
await browser.close();

