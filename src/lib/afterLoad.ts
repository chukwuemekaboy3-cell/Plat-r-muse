"use client";

import { useEffect, useState } from "react";

// One shared signal: the page has loaded and the browser has had an idle moment since.
// Animation set-up that isn't needed for the first screen waits for it, so it doesn't compete
// with the first paint and hydration on a phone. On later client-side navigations the page is
// already loaded, so it resolves at the next idle moment.
let ready: Promise<void> | null = null;

function whenLoadedAndIdle(): Promise<void> {
  if (!ready) {
    ready = new Promise<void>((resolve) => {
      const idle = () => {
        if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => resolve(), { timeout: 2000 });
        else setTimeout(resolve, 200); // Safari before 18
      };
      if (document.readyState === "complete") idle();
      else window.addEventListener("load", idle, { once: true });
    });
  }
  return ready;
}

/** Runs cb after load + idle. Returns a cancel function. */
export function afterLoad(cb: () => void): () => void {
  let cancelled = false;
  whenLoadedAndIdle().then(() => {
    if (!cancelled) cb();
  });
  return () => {
    cancelled = true;
  };
}

/** False during the first load, true once the page has loaded and the browser was idle. */
export function useAfterLoad(): boolean {
  const [isReady, setReady] = useState(false);
  useEffect(() => afterLoad(() => setReady(true)), []);
  return isReady;
}
