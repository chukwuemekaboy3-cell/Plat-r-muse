"use client";

import { useEffect, useState } from "react";

/**
 * True once the element is within `margin` of the viewport (then stays true).
 * Used to set up below-the-fold animations lazily, so start-up (hydration) on a phone isn't
 * also paying for ScrollTriggers, pins and timelines the visitor hasn't reached yet.
 */
export function useNearViewport(ref: React.RefObject<Element | null>, margin = "50%"): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: `0px 0px ${margin} 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
