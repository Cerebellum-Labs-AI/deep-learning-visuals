import type { ReactNode } from "react";
import { box } from "../layout";
import { TokenRow, type Token } from "../parts/tokens";
import { Figure, type FigureProps } from "../sketch/Figure";
import { Dim, Label } from "../sketch/primitives";

/**
 * Prefix caching. Two requests that start with the same tokens (a shared system prompt): the server keeps the
 * work it did on the prefix for the first request and only computes the new tokens of the second.
 */
export function PrefixCache({
  prefix = ["You", "are", "a", "careful", "editor", "."],
  first = ["Fix", "this", "email"],
  second = ["Shorten", "my", "bio"],
  prefixLabel = "system prompt",
  caption,
  theme,
}: {
  prefix?: string[];
  first?: string[];
  second?: string[];
  prefixLabel?: string;
  caption?: ReactNode;
  theme?: FigureProps["theme"];
}) {
  const left = 110;
  const n = prefix.length + Math.max(first.length, second.length);
  const cell = Math.min(66, (720 - left - 24) / n);
  const row = (rest: string[], reuse: boolean): Token[] => [
    ...prefix.map((t): Token => ({ text: t, mark: reuse ? "kept" : "plain", tone: reuse ? "green" : "brown" })),
    ...rest.map((t): Token => ({ text: t, tone: "brown" })),
  ];
  return (
    <Figure
      height={200}
      theme={theme}
      caption={caption}
      alt={`Prefix caching. Request 1 computes all ${prefix.length + first.length} tokens: a ${prefix.length}-token ${prefixLabel} and ${first.length} of its own. Request 2 starts with the same ${prefix.length} tokens, which are reused from the cache, and computes only its own ${second.length}.`}
    >
      <Label at={{ x: 24, y: 30 }} text="Two requests, one shared prefix" kind="title" />
      <Label at={{ x: 24, y: 78 }} text="Request 1" kind="label" />
      <TokenRow box={box(left, 58, cell * (prefix.length + first.length), 30)} tokens={row(first, false)} />
      <Label at={{ x: 24, y: 128 }} text="Request 2" kind="label" />
      <TokenRow box={box(left, 108, cell * (prefix.length + second.length), 30)} tokens={row(second, true)} />
      <Dim from={{ x: left + 4, y: 150 }} to={{ x: left + cell * prefix.length - 4, y: 150 }} text={`${prefixLabel}: reused from the cache`} tone="green" />
      <Dim from={{ x: left + cell * prefix.length + 4, y: 150 }} to={{ x: left + cell * (prefix.length + second.length) - 4, y: 150 }} text="computed" tone="brown" />
    </Figure>
  );
}
