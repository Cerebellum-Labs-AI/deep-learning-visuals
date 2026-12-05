"use client";

import type { ReactNode } from "react";

export type Step = { label: string; note?: ReactNode };

/** A row of buttons that picks one of a figure's states, with a line of text for the chosen one. */
export function Steps({ steps, at, onChange, name }: { steps: Step[]; at: number; onChange: (i: number) => void; name: string }) {
  return (
    <div className="dlv-controls">
      <div className="dlv-seg" role="group" aria-label={name}>
        {steps.map((s, i) => (
          <button key={s.label} type="button" className="dlv-btn" aria-pressed={i === at} onClick={() => onChange(i)}>
            {s.label}
          </button>
        ))}
      </div>
      {steps.some((s) => s.note) && (
        <p className="dlv-step-note" aria-live="polite">
          {steps[at].note}
        </p>
      )}
    </div>
  );
}
