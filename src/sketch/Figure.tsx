import type { ReactNode } from "react";
import { css, type Theme } from "../theme";

export type FigureProps = {
  /** The drawing's own coordinate space. Parts are placed in these units; 720 wide reads 1:1 in a text column. */
  width?: number;
  height: number;
  /** What the figure shows, for screen readers. */
  alt: string;
  caption?: ReactNode;
  /** Buttons and the like, shown between the drawing and the caption. */
  controls?: ReactNode;
  theme?: Theme;
  /** Leave the paper colour out and draw straight onto the page. */
  bare?: boolean;
  /** The drawing scrolls sideways below this width instead of shrinking further. */
  minWidth?: number;
  children: ReactNode;
};

/** The sheet a drawing sits on: sizing, theme, caption. Put parts and marks inside. */
export function Figure({ width = 720, height, alt, caption, controls, theme = "dark", bare, minWidth = 520, children }: FigureProps) {
  return (
    <figure className="dlv" data-theme={theme} data-bare={bare ? "" : undefined}>
      {/* React keeps one copy of this in the document however many figures a page has */}
      <style href="dlv-0" precedence="default">
        {css}
      </style>
      <div className="dlv-frame">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={alt} style={{ minWidth }}>
          {children}
        </svg>
      </div>
      {controls}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
