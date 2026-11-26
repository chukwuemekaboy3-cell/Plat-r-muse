"use client";

import { useEffect, useId, useRef, useState } from "react";
import { introAlreadySeen, markIntroDone } from "@/lib/intro";
import styles from "./IntroLoader.module.css";

/**
 * First visit only (~1.4s): a cloche is sketched onto a plate, steam escapes, then the dome
 * lifts away and the page underneath is served.
 * Pure CSS keyframes (transform + opacity), so it plays from the very first paint instead of
 * waiting for JavaScript to download — on a slow phone the old GSAP version sat frozen for
 * seconds first. JS only adds tap/key-to-skip and removes the element when it's done.
 * Hidden before paint on repeat visits and with reduced motion (inline head script).
 */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const clipId = useId().replace(/:/g, "");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    markIntroDone(); // remember the visit straight away (also for repeat / reduced-motion visits)
    if (introAlreadySeen() && getComputedStyle(el).display === "none") return;
    const onEnd = (e: AnimationEvent) => e.target === el && setGone(true);
    const skip = () => el.setAttribute("data-skip", "");
    el.addEventListener("animationend", onEnd);
    el.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      el.removeEventListener("animationend", onEnd);
      el.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className={styles.root} data-intro aria-hidden="true">
      <svg className={styles.mark} viewBox="0 0 240 200">
        <defs>
          <clipPath id={clipId}>
            <rect className={styles.draw} x="20" y="0" width="200" height="160" />
          </clipPath>
        </defs>

        {/* Steam (revealed as the dome lifts) */}
        <g className={styles.steam}>
          <path d="M102 132 c-8 -12 8 -20 0 -34" />
          <path d="M120 128 c-8 -12 8 -20 0 -38" />
          <path d="M138 132 c-8 -12 8 -20 0 -34" />
        </g>

        {/* Dome + knob, sketched in by the clip */}
        <g className={styles.dome}>
          <g clipPath={`url(#${clipId})`}>
            <path className={styles.line} d="M42 150 C42 86 78 50 120 50 C162 50 198 86 198 150" />
            <path className={styles.shine} d="M68 126 C70 98 86 78 108 68" />
          </g>
          <g className={styles.knob}>
            <path className={styles.line} d="M114 50 V44 H126 V50" />
            <circle className={styles.line} cx="120" cy="38" r="6" />
          </g>
        </g>

        {/* Plate */}
        <g className={styles.plate}>
          <path className={styles.line} d="M22 152 H218" />
          <path className={styles.rim} d="M48 160 H192" />
        </g>
      </svg>
    </div>
  );
}
