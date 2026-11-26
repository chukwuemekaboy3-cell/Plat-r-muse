"use client";

// Lets the hero wait for the intro loader before it animates in.
const INTRO_KEY = "pm-intro";
let done = false;
const waiting = new Set<() => void>();

export function introAlreadySeen(): boolean {
  return done || document.documentElement.classList.contains("seen-intro");
}

/** Called when the cloche starts lifting, so the hero animates in as it's revealed. */
export function markIntroDone(): void {
  if (done) return;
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

/**
 * Inline <head> script, runs before first paint:
 * - "motion-ok" on <html> when motion is allowed (lets CSS pre-hide things GSAP will reveal)
 * - "seen-intro" on repeat visits or reduced motion (hides the loader with no flash)
 */
export const INTRO_HEAD_SCRIPT = `(function(){var d=document.documentElement;try{var r=matchMedia("(prefers-reduced-motion: reduce)").matches;if(!r)d.classList.add("motion-ok");if(r||localStorage.getItem("${INTRO_KEY}"))d.classList.add("seen-intro")}catch(e){d.classList.add("seen-intro")}})()`;
