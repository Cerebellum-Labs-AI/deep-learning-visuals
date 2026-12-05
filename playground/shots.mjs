// Saves a picture of every figure in the playground, in both themes, to playground/shots.
// Start the playground first (`npm run dev`), then `npm run shots`. Pass figure names to limit it.
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

// require, not import: it also finds a Playwright installed outside this project
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.env.PLAYGROUND ?? "http://localhost:5199";
const want = process.argv.slice(2);
mkdirSync(new URL("./shots", import.meta.url), { recursive: true });
const browser = await chromium.launch();
for (const theme of ["dark", "light"]) {
  const page = await browser.newPage({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 2 });
  page.on("console", (m) => m.type() === "error" && console.error(`[${theme}]`, m.text()));
  page.on("pageerror", (e) => console.error(`[${theme}]`, e.message));
  await page.goto(`${base}/?theme=${theme}`);
  await page.waitForSelector("[data-figure]");
  await page.evaluate(() => document.fonts.ready);
  for (const el of await page.locator("[data-figure]").all()) {
    const name = await el.getAttribute("data-figure");
    if (want.length && !want.includes(name)) continue;
    const player = (await el.locator(".dlv-btn", { hasText: "Play" }).count()) > 0;
    const buttons = player ? [] : await el.locator(".dlv-btn").all();
    if (player) {
      // a sequence: one picture of the whole, one part-way through
      await el.locator(".dlv-btn", { hasText: "Start over" }).click();
      for (let n = 0; n < 4; n++) await el.locator(".dlv-btn", { hasText: "Next" }).click();
      await page.waitForTimeout(450);
      await el.locator(".dlv").screenshot({ path: new URL(`./shots/${name}-stepping-${theme}.png`, import.meta.url).pathname });
      continue;
    }
    if (!buttons.length) await el.locator(".dlv").screenshot({ path: new URL(`./shots/${name}-${theme}.png`, import.meta.url).pathname });
    for (let i = 0; i < buttons.length; i++) {
      await buttons[i].click();
      await page.waitForTimeout(450);
      await el.locator(".dlv").screenshot({ path: new URL(`./shots/${name}-${i}-${theme}.png`, import.meta.url).pathname });
    }
  }
  await page.close();
}
await browser.close();
