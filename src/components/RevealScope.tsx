"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MQ } from "@/lib/gsap";

/**
 * Scroll reveals for a whole page, on every device (touch included):
 * - [data-reveal]       rises and fades into place as it enters the viewport (batched, staggered)
 * - [data-reveal-roll]  inside a revealed element: rolls in like a plate being set down
 * transform + opacity only. Elements are pre-hidden by CSS only while this scope is
 * [data-pending] and motion is allowed; a 3s CSS fallback shows them if JS never runs.
 * Reduced motion: nothing hidden, nothing animated.
 */
export default function RevealScope({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", el);
        const rolls = gsap.utils.toArray<HTMLElement>("[data-reveal-roll]", el);
        el.removeAttribute("data-pending");
        if (!items.length) return;
        gsap.set(items, { opacity: 0, y: 32 });
        if (rolls.length) gsap.set(rolls, { opacity: 0, scale: 0.4, rotation: -140, x: -24 });

        ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => {
            // clearProps: hand the element back to its own CSS (e.g. hover transforms) once revealed.
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true, clearProps: "opacity,transform" });
            const inner = batch.flatMap((b) => gsap.utils.toArray<HTMLElement>("[data-reveal-roll]", b));
            if (inner.length)
              gsap.to(inner, {
                opacity: 1,
                scale: 1,
                rotation: 0,
                x: 0,
                duration: 1,
                ease: "back.out(1.6)",
                stagger: 0.08,
                delay: 0.1,
                clearProps: "opacity,transform",
              });
          },
        });
      });
      mm.add(MQ.reduced, () => el.removeAttribute("data-pending"));

      // Sections with `content-visibility: auto` use an estimated size until first drawn, so
      // scroll positions measured before that can be off. Re-measure once (debounced) whenever a
      // section actually gets drawn. (The event doesn't bubble, hence the capture listener.)
      let timer = 0;
      const onCv = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      };
      el.addEventListener("contentvisibilityautostatechange", onCv, true);

      return () => {
        window.clearTimeout(timer);
        el.removeEventListener("contentvisibilityautostatechange", onCv, true);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} data-reveal-scope data-pending>
      {children}
    </div>
  );
}
