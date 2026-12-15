import type { ReactNode } from "react";
import { box } from "../layout";
import { TokenRow, type Token } from "../parts/tokens";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Dim, Label } from "../sketch/primitives";

/** One pass of the large model with a draft: the token it produced itself, then the draft's guesses. */
export type SpecPass = { own: string; guesses: string[]; kept: number };

const example: SpecPass[] = [
  { own: "The", guesses: ["bridge", "opened", "in"], kept: 3 },
  { own: "1932", guesses: [",", "and", "was"], kept: 1 },
  { own: "two", guesses: ["years", "late", "."], kept: 3 },
];

/**
 * Speculative decoding. A small draft guesses the next few tokens; the large model checks all of them in one
 * pass and keeps the guesses up to the first one it would not have written itself. Top: one token per pass.
 * Bottom: the same text in fewer passes.
 */
export function SpeculativeDecoding({ passes = example, draft = "draft", caption, theme }: { passes?: SpecPass[]; draft?: string; caption?: ReactNode; theme?: FigureProps["theme"] }) {
  const text = passes.flatMap((p) => [p.own, ...p.guesses.slice(0, p.kept)]);
  const n = text.length;
  const left = 24;
  const cell = Math.min(64, (720 - 2 * left) / n);
  const w = cell * n;
  const plainRow = box(left, 62, w, 30);
  const specRow = box(left, 186, w, 30);
  const tokens: Token[] = passes.flatMap((p) => [{ text: p.own }, ...p.guesses.slice(0, p.kept).map((g): Token => ({ text: g, mark: "kept" }))]);
  let at = 0;
  const spans = passes.map((p) => {
    const start = at;
    at += 1 + p.kept;
    return { start, len: 1 + p.kept, dropped: p.guesses.slice(p.kept) };
  });
  const perPass = n / passes.length;
  return (
    <Figure
      height={308}
      theme={theme}
      caption={caption}
      alt={`Speculative decoding. Without a draft, the large model makes ${n} passes for ${n} tokens: ${text.join(" ")}. With a ${draft} that guesses ${passes[0].guesses.length} tokens ahead, the same ${n} tokens take ${passes.length} passes: ${spans.map((s, i) => `pass ${i + 1} yields ${s.len} token${s.len > 1 ? "s" : ""}${s.dropped.length ? ` and throws away ${s.dropped.length} wrong guess${s.dropped.length > 1 ? "es" : ""}` : ""}`).join(", ")}. That is ${perPass.toFixed(1)} tokens per pass.`}
    >
      <Label at={{ x: left, y: 30 }} text="Without a draft" kind="title" />
      <Label at={{ x: left + 122, y: 30 }} text="one pass of the large model per token" kind="num" tone="muted" />
      <TokenRow box={plainRow} tokens={text} />
      {text.map((_, i) => (
        <Dim key={i} from={{ x: left + cell * i + 4, y: 102 }} to={{ x: left + cell * (i + 1) - 4, y: 102 }} text={`${i + 1}`} tone="brown" />
      ))}
      <Label at={{ x: left + w, y: 136 }} text={`${n} passes`} kind="note" tone="brown" anchor="end" />

      <Label at={{ x: left, y: 164 }} text={`With a ${draft}`} kind="title" />
      <Label at={{ x: left + 122, y: 164 }} text="the draft guesses ahead, the large model checks the guesses in one pass" kind="num" tone="muted" />
      <TokenRow box={specRow} tokens={tokens} />
      {spans.map((s, i) => (
        <g key={i}>
          <Dim from={{ x: left + cell * s.start + 4, y: 226 }} to={{ x: left + cell * (s.start + s.len) - 4, y: 226 }} text={`pass ${i + 1}: ${s.len} token${s.len > 1 ? "s" : ""}`} tone="brown" />
          {s.dropped.length > 0 && (
            <TokenRow
              box={box(left + cell * (s.start + s.len), 252, cell * s.dropped.length, 26)}
              tokens={s.dropped.map((g): Token => ({ text: g, mark: "dropped" }))}
              size={10.5}
            />
          )}
          {s.dropped.length > 0 && <Label at={{ x: left + cell * (s.start + s.len) - 8, y: 270 }} text="wrong guesses, thrown away" kind="note" tone="brown" anchor="end" size={13} />}
        </g>
      ))}
      <Label at={{ x: left + w, y: 298 }} text={`${passes.length} passes, ${perPass.toFixed(1)} tokens per pass`} kind="note" tone="green" anchor="end" />
    </Figure>
  );
}
