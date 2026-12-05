"use client";

import { type ReactNode, useEffect, useState } from "react";

/**
 * Back, next and play for a figure that is a sequence. `at` counts how many steps are showing,
 * from 1 to `count`. Play starts over when it is pressed at the end.
 */
export function Player({ at, count, onChange, status, name, interval = 650 }: { at: number; count: number; onChange: (at: number) => void; status?: ReactNode; name: string; interval?: number }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (at >= count) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => onChange(at + 1), interval);
    return () => clearTimeout(timer);
  }, [playing, at, count, interval, onChange]);
  const stop = (next: number) => {
    setPlaying(false);
    onChange(next);
  };
  return (
    <div className="dlv-controls">
      <div className="dlv-seg" role="group" aria-label={name}>
        <button type="button" className="dlv-btn" onClick={() => stop(1)} disabled={at === 1 && !playing}>
          Start over
        </button>
        <button type="button" className="dlv-btn" onClick={() => stop(Math.max(1, at - 1))} disabled={at <= 1}>
          Back
        </button>
        <button type="button" className="dlv-btn" onClick={() => stop(Math.min(count, at + 1))} disabled={at >= count}>
          Next
        </button>
        <button
          type="button"
          className="dlv-btn"
          aria-pressed={playing}
          onClick={() => {
            if (playing) return setPlaying(false);
            if (at >= count) onChange(1);
            setPlaying(true);
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      {status && (
        <p className="dlv-step-note" aria-live="polite" style={{ minHeight: "1.5em" }}>
          {status}
        </p>
      )}
    </div>
  );
}
