"use client";

import { useId, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { introAlreadySeen, markIntroDone } from "@/lib/intro";
import styles from "./IntroLoader.module.css";

/**
 * First visit only (~1.4s): a cloche is sketched onto a plate, steam escapes,
 * then the dome lifts away and the page underneath is served.
 * Transform + opacity only: the "drawing" is a clip rect scaling across, not stroke animation.
 * Tap / any key skips. Hidden before paint on repeat visits and with reduced motion.
 */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const clipId = useId().replace(/:/g, "");

  useGSAP(
    () => {
      if (introAlreadySeen()) {
        markIntroDone();
        return;
      }
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ onComplete: () => setGone(true) });

      tl.fromTo(q("[data-plate]"), { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power3.out", svgOrigin: "120 152" })
        .fromTo(q("[data-reveal]"), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.inOut", svgOrigin: "20 0" }, 0.15)
        .fromTo(q("[data-knob]"), { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)", svgOrigin: "120 38" }, 0.5)
        // Lift: the hero starts arriving the moment the dome leaves the plate.
        .add(markIntroDone, 0.78)
        .to(q("[data-dome]"), { y: -150, rotation: -9, opacity: 0, duration: 0.5, ease: "power3.in", svgOrigin: "120 150" }, 0.78)
        .fromTo(
          q("[data-steam]"),
          { y: 10, opacity: 0 },
          { y: -40, opacity: 0.8, duration: 0.45, ease: "power2.out", stagger: 0.07 },
          0.8,
        )
        .to(q("[data-steam]"), { opacity: 0, duration: 0.25 }, 1.15)
        .to(root.current, { opacity: 0, duration: 0.35, ease: "power2.out" }, 1.05);

      const skip = () => tl.timeScale(4);
      const el = root.current!;
      el.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);
      return () => {
        el.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className={styles.root} data-intro aria-hidden="true">
      <svg className={styles.mark} viewBox="0 0 240 200">
        <defs>
          <clipPath id={clipId}>
            <rect data-reveal x="20" y="0" width="200" height="160" />
          </clipPath>
        </defs>

        {/* Steam (revealed as the dome lifts) */}
        <g className={styles.steam}>
          <path data-steam d="M102 132 c-8 -12 8 -20 0 -34" />
          <path data-steam d="M120 128 c-8 -12 8 -20 0 -38" />
          <path data-steam d="M138 132 c-8 -12 8 -20 0 -34" />
        </g>

        {/* Dome + knob, sketched in by the clip */}
        <g data-dome>
          <g clipPath={`url(#${clipId})`}>
            <path className={styles.line} d="M42 150 C42 86 78 50 120 50 C162 50 198 86 198 150" />
            <path className={styles.shine} d="M68 126 C70 98 86 78 108 68" />
          </g>
          <g data-knob>
            <path className={styles.line} d="M114 50 V44 H126 V50" />
            <circle className={styles.line} cx="120" cy="38" r="6" />
          </g>
        </g>

        {/* Plate */}
        <g data-plate>
          <path className={styles.line} d="M22 152 H218" />
          <path className={styles.rim} d="M48 160 H192" />
        </g>
      </svg>
    </div>
  );
}
