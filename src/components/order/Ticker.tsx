"use client";

import { useState } from "react";
import styles from "./Ticker.module.css";

type Props = {
  value: number;
  format: (n: number) => string;
  className?: string;
};

/**
 * A number that ticks like an odometer: when the value changes, only the characters that changed
 * roll in (up when it grows, down when it shrinks). CSS keyframes on transform + opacity only;
 * nothing animates on first render or with reduced motion. Screen readers get the plain text.
 */
export default function Ticker({ value, format, className }: Props) {
  const [prev, setPrev] = useState(value);
  const [dir, setDir] = useState(0);
  // Adjusting state during render (React docs pattern): remember which way the value moved.
  if (prev !== value) {
    setPrev(value);
    setDir(value > prev ? 1 : -1);
  }
  const text = format(value);
  const chars = [...text];
  return (
    <span className={`${styles.ticker} ${className ?? ""}`}>
      <span className="sr-only">{text}</span>
      <span className={styles.odo} data-dir={dir} aria-hidden="true">
        {chars.map((c, i) => {
          // Keyed by position from the right + character: unchanged characters stay put,
          // changed ones mount fresh and play the roll.
          const pos = chars.length - i;
          return (
            <span key={`${pos}:${c}`} className={styles.ch} style={{ "--d": pos } as React.CSSProperties}>
              {c}
            </span>
          );
        })}
      </span>
    </span>
  );
}
