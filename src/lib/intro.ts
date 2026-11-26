"use client";

// Lets the hero wait for the intro loader before it animates in.
const INTRO_KEY = "pm-intro";
let done = false;
const waiting = new Set<() => void>();

export function introAlreadySeen(): boolean {
  return done || document.documentElement.classList.contains("seen-intro");
}

export function markIntroDone(): void {
  done = true;
  try {
    localStorage.setItem(INTRO_KEY, "1");
  } catch {}
  waiting.forEach((cb) => cb());
  waiting.clear();
}

/** Runs cb once the intro has finished (immediately if it was skipped). Returns an unsubscribe. */
export function whenIntroDone(cb: () => void): () => void {
  if (introAlreadySeen()) {
    cb();
    return () => {};
  }
  waiting.add(cb);
  return () => waiting.delete(cb);
}

/** Inline <head> script: hides the loader before first paint on repeat visits or reduced motion. */
export const INTRO_HEAD_SCRIPT = `try{if(localStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("seen-intro")}catch(e){document.documentElement.classList.add("seen-intro")}`;
