"use client";

// Single place where GSAP plugins are registered. Import GSAP from here in client components only.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin);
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

export { gsap, ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, useGSAP };
