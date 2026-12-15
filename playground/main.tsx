import { type ReactNode, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import * as V from "../src";
import { Composed } from "./Composed";
import { charts } from "./Charts";

// Every figure in the library on one page, in both themes. `npm run dev` serves it; `npm run shots`
// saves a picture of each to playground/shots. Add new figures to the list.

const figures: [string, ReactNode][] = [
  ["H100Map", <V.H100Map />],
  ["MemoryLadder", <V.MemoryLadder />],
  ["VectorAdd", <V.VectorAdd />],
  ["NextToken", <V.NextToken />],
  ["KernelAnatomy", <V.KernelAnatomy />],
  ["Coalescing", <V.Coalescing />],
  ["MatmulTiling", <V.MatmulTiling />],
  ["FusedSoftmax", <V.FusedSoftmax />],
  ["SpeculativeDecoding", <V.SpeculativeDecoding />],
  ["StreamTargets", <V.StreamTargets />],
  ["Precision", <V.Precision />],
  ["PrefixCache", <V.PrefixCache />],
  ["Composed", <Composed />],
  ...charts,
];

function App() {
  const [theme, setTheme] = useState<"dark" | "light">(new URLSearchParams(location.search).get("theme") === "light" ? "light" : "dark");
  const only = new URLSearchParams(location.search).get("only");
  const dark = theme === "dark";
  return (
    <div
      style={{
        minHeight: "100vh",
        background: dark ? "#070707" : "#f4f2ec",
        color: dark ? "#d9d5cc" : "#1a1a18",
        fontFamily: "Urbanist, system-ui, sans-serif",
        fontSize: 18,
        padding: "32px 20px 80px",
        // the page sets the figure's theme by overriding nothing: each figure gets it as a prop below
      }}
    >
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        {!only && (
          <button onClick={() => setTheme(dark ? "light" : "dark")} style={{ font: "inherit", fontSize: 14, padding: "6px 12px", marginBottom: 12 }}>
            {dark ? "Light" : "Dark"} theme
          </button>
        )}
        {figures
          .filter(([name]) => !only || only === name)
          .map(([name, node]) => (
            <section key={name} id={name} data-figure={name} data-theme-wrap={theme}>
              {!only && <h2 style={{ fontSize: 15, opacity: 0.6, margin: "40px 0 0" }}>{name}</h2>}
              <ThemeScope theme={theme}>{node}</ThemeScope>
            </section>
          ))}
      </div>
    </div>
  );
}

/** Figures default to dark. The playground flips them by setting the attribute the stylesheet reads. */
function ThemeScope({ theme, children }: { theme: string; children: ReactNode }) {
  return (
    <div
      ref={(el) => {
        el?.querySelectorAll(".dlv").forEach((f) => f.setAttribute("data-theme", theme));
      }}
    >
      {children}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
