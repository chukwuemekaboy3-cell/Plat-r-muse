"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * False on the server and during hydration, true afterwards. For UI that depends on browser
 * storage (the cart): render a neutral placeholder first instead of a wrong state
 * (e.g. "Your cart is empty" flashing before the saved cart is read).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
