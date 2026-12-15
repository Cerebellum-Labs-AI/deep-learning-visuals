import type { ReactNode } from "react";
import { box } from "../layout";
import { TokenRow, type Token } from "../parts/tokens";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Label } from "../sketch/primitives";

/** A number format as its bit fields: sign, exponent, mantissa. */
export type BitFormat = { name: string; sign: number; exponent: number; mantissa: number };

// IEEE-style layouts: bfloat16 is 1 sign, 8 exponent, 7 mantissa bits; FP8 E4M3 is 1 sign, 4 exponent, 3 mantissa.
const bf16: BitFormat = { name: "BF16", sign: 1, exponent: 8, mantissa: 7 };
const fp8: BitFormat = { name: "FP8", sign: 1, exponent: 4, mantissa: 3 };

const bits = (f: BitFormat, tone: Token["tone"], kept: boolean): Token[] =>
  [...Array(f.sign).fill("s"), ...Array(f.exponent).fill("e"), ...Array(f.mantissa).fill("m")].map((t: string) => ({ text: t, tone, mark: kept ? "kept" : "plain" }));

/**
 * One number stored in two formats, a cell per bit. Quantizing a model's weights (or its KV cache) to the
 * narrower format halves the bytes the GPU moves per number, at the price of fewer mantissa bits.
 */
export function Precision({ wide = bf16, narrow = fp8, what = "weight", caption, theme }: { wide?: BitFormat; narrow?: BitFormat; what?: string; caption?: ReactNode; theme?: FigureProps["theme"] }) {
  const n = (f: BitFormat) => f.sign + f.exponent + f.mantissa;
  const cell = 34;
  const left = 110;
  return (
    <Figure
      height={176}
      theme={theme}
      caption={caption}
      alt={`One ${what} stored two ways. ${wide.name}: ${n(wide)} bits (${wide.sign} sign, ${wide.exponent} exponent, ${wide.mantissa} mantissa). ${narrow.name}: ${n(narrow)} bits (${narrow.sign} sign, ${narrow.exponent} exponent, ${narrow.mantissa} mantissa), ${Math.round((n(narrow) / n(wide)) * 100)}% of the size.`}
    >
      <Label at={{ x: 24, y: 30 }} text={`One ${what}, stored two ways`} kind="title" />
      <Label at={{ x: 24, y: 76 }} text={wide.name} kind="label" tone="brown" />
      <TokenRow box={box(left, 56, cell * n(wide), 30)} tokens={bits(wide, "brown", false)} />
      <Label at={{ x: left + cell * n(wide) + 12, y: 76 }} text={`${n(wide)} bits`} kind="num" tone="brown" />
      <Label at={{ x: 24, y: 126 }} text={narrow.name} kind="label" tone="green" />
      <TokenRow box={box(left, 106, cell * n(narrow), 30)} tokens={bits(narrow, "green", true)} />
      <Label at={{ x: left + cell * n(narrow) + 12, y: 126 }} text={`${n(narrow)} bits`} kind="num" tone="green" />
      <Label at={{ x: 696, y: 164 }} text="s sign, e exponent, m mantissa" kind="note" tone="muted" anchor="end" size={13} />
    </Figure>
  );
}
