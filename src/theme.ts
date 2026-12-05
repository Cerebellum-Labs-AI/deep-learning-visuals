// The palette: ink on paper, plus forest green and dark brown. Colour carries meaning, the same
// in every figure: green is memory and the data in it, brown is compute and the threads doing it,
// ink is structure and labels.

export type Tone = "ink" | "muted" | "green" | "brown";
export type Theme = "dark" | "light" | "auto";

export const stroke: Record<Tone, string> = {
  ink: "var(--dlv-ink)",
  muted: "var(--dlv-muted)",
  green: "var(--dlv-green)",
  brown: "var(--dlv-brown)",
};

/** Flat fills: a tint of each tone, quiet enough to sit under ink. */
export const wash: Record<Tone, string> = {
  ink: "var(--dlv-ink-wash)",
  muted: "var(--dlv-ink-wash)",
  green: "var(--dlv-green-wash)",
  brown: "var(--dlv-brown-wash)",
};

const dark = `--dlv-paper:#0b0b0a;--dlv-ink:#ece8df;--dlv-muted:#8f8b84;--dlv-ink-wash:rgba(236,232,223,.07);--dlv-green:#5fa377;--dlv-green-wash:#16301f;--dlv-brown:#b98a63;--dlv-brown-wash:#33221a;`;
const light = `--dlv-paper:#fbfaf6;--dlv-ink:#141412;--dlv-muted:#6f6b64;--dlv-ink-wash:rgba(20,20,18,.06);--dlv-green:#1f5c38;--dlv-green-wash:#dbe8dd;--dlv-brown:#5a3a22;--dlv-brown-wash:#ead9c8;`;

/** One stylesheet for every figure on a page. A host page can override any --dlv-* variable on .dlv. */
export const css = `
.dlv{${dark}--dlv-font:inherit;--dlv-font-note:"Instrument Serif","Iowan Old Style",Georgia,serif;--dlv-font-num:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
margin:2.2em 0;color:var(--dlv-ink);font-family:var(--dlv-font)}
.dlv[data-theme=light]{${light}}
@media (prefers-color-scheme:light){.dlv[data-theme=auto]{${light}}}
.dlv-frame{overflow-x:auto;border-radius:10px;background:var(--dlv-paper)}
.dlv[data-bare] .dlv-frame{background:none}
.dlv svg{display:block;width:100%;height:auto}
.dlv svg text{font-family:var(--dlv-font);fill:var(--dlv-ink)}
.dlv svg text.dlv-note{font-family:var(--dlv-font-note);font-style:italic}
.dlv svg text.dlv-num{font-family:var(--dlv-font-num)}
.dlv-s{fill:none;stroke-linecap:round;stroke-linejoin:round}
.dlv-flow{stroke-dasharray:1.5 7;animation:dlv-run 1.1s linear infinite}
.dlv-flow[data-speed=slow]{animation-duration:2.6s}
.dlv-flow[data-speed=fast]{animation-duration:.55s}
@keyframes dlv-run{to{stroke-dashoffset:-17}}
.dlv-fade{transition:opacity .35s ease}
.dlv figcaption{margin-top:.8em;font-size:.86em;line-height:1.5;color:var(--dlv-muted);text-wrap:pretty}
.dlv-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px}
.dlv-seg{display:inline-flex;flex-wrap:wrap;gap:6px}
.dlv-btn{appearance:none;font:500 13px/1 var(--dlv-font);color:var(--dlv-muted);background:none;border:1px solid color-mix(in srgb,var(--dlv-muted) 45%,transparent);border-radius:255px 14px 225px 14px/14px 225px 14px 255px;padding:7px 12px;cursor:pointer;transition:color .15s,border-color .15s,background-color .15s}
.dlv-btn:hover{color:var(--dlv-ink);border-color:var(--dlv-ink)}
.dlv-btn[aria-pressed=true]{color:var(--dlv-paper);background:var(--dlv-ink);border-color:var(--dlv-ink)}
.dlv-btn:focus-visible{outline:2px solid var(--dlv-green);outline-offset:2px}
.dlv-btn:disabled{opacity:.35;cursor:default}
.dlv-step-note{flex-basis:100%;margin:6px 0 0;min-height:3em;font-size:.95em;line-height:1.5;color:var(--dlv-ink)}
@media (prefers-reduced-motion:reduce){.dlv-flow{animation:none}.dlv-fade{transition:none}}
`;
