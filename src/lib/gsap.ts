"use client";

// Shared GSAP setup: only the core, ScrollTrigger and the React hook, which almost every page uses.
// Heavier plugins are registered by the components that need them, so pages that don't use
// them don't download them: SplitText (home hero), Flip (stations). Draggable / InertiaPlugin
// get added with the surprise-packages carousel.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

/** Media queries shared by every animated component (used with gsap.matchMedia). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  fine: "(pointer: fine) and (prefers-reduced-motion: no-preference)",
  /** Touch screens (phones, tablets): use for touch replacements of mouse-only effects. */
  touch: "(pointer: coarse) and (prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
} as const;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduced).matches;
}

export { gsap, ScrollTrigger, useGSAP };
