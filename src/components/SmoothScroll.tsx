"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, MQ } from "@/lib/gsap";
import { afterLoad } from "@/lib/afterLoad";

let lenis: Lenis | null = null;

/** The active Lenis instance (null with reduced motion). */
export function getLenis(): Lenis | null {
  return lenis;
}

/** Scrolls to an element or the top, through Lenis when it's running. */
export function scrollToTarget(target: string | HTMLElement | number, immediate = false): void {
  if (lenis) {
    lenis.scrollTo(target, { immediate, force: true, offset: typeof target === "number" ? 0 : -80 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ block: "start" });
  }
}

/**
 * Lenis smooth scroll driven by GSAP's ticker, kept in sync with ScrollTrigger.
 * Desktop (fine pointer) only, and off with reduced motion. On touch screens Lenis did nothing
 * (native scroll) but still ran a per-frame callback forever, so phones now use plain native scroll.
 * Starts once the page has loaded (native scrolling until then).
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mql = window.matchMedia(MQ.fine);
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      if (lenis) return;
      lenis = new Lenis({ autoRaf: false, syncTouch: false, lerp: 0.1, anchors: false });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };
    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      tick = null;
      lenis?.destroy();
      lenis = null;
    };
    const sync = () => (mql.matches ? start() : stop());

    let listening = false;
    const cancel = afterLoad(() => {
      sync();
      mql.addEventListener("change", sync);
      listening = true;
    });

    // Sections with `content-visibility: auto` use an estimated size until first drawn, so scroll
    // positions measured before that can be off. Re-measure (debounced) when one gets drawn.
    // (The event does not bubble, hence the capture listener.)
    let timer = 0;
    const onCv = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    document.addEventListener("contentvisibilityautostatechange", onCv, true);

    return () => {
      cancel();
      window.clearTimeout(timer);
      document.removeEventListener("contentvisibilityautostatechange", onCv, true);
      if (listening) mql.removeEventListener("change", sync);
      stop();
    };
  }, []);

  // New route: jump to the top (or the hash) and re-measure scroll triggers.
  // Layout effect = runs inside React's commit, before the browser captures the new page
  // for the view transition, so the incoming snapshot is already at the right scroll position.
  useLayoutEffect(() => {
    const hash = window.location.hash;
    const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (el) scrollToTarget(el, true);
    else scrollToTarget(0, true);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
