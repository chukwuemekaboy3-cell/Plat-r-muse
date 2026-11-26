"use client";

// Shared station selection (exact guest count + chosen bars), used by the bar detail view and
// the quote builder. External store + useSyncExternalStore: no context needed, no hydration flash.
import { useSyncExternalStore } from "react";
import { BARS, GUEST_LIMITS, TIERS, tierForGuests } from "@/data/stations";
import { money } from "./money";
import { STATION_BUILDER } from "@/data/content";

export type Quote = { guests: number; bars: string[] };

const SERVER: Quote = { guests: GUEST_LIMITS.start, bars: [] };
let state: Quote = SERVER;
const listeners = new Set<() => void>();
const emit = (next: Quote) => {
  state = next;
  listeners.forEach((l) => l());
};

export const quoteStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get: () => state,
  /** Sets the exact guest count (raised to GUEST_LIMITS.min if lower). */
  setGuests(n: number) {
    const guests = Math.max(GUEST_LIMITS.min, Math.floor(n));
    if (Number.isFinite(guests) && guests !== state.guests) emit({ ...state, guests });
  },
  toggle(slug: string) {
    emit({ ...state, bars: state.bars.includes(slug) ? state.bars.filter((s) => s !== slug) : [...state.bars, slug] });
  },
};

export function useQuote(): Quote {
  return useSyncExternalStore(quoteStore.subscribe, quoteStore.get, () => SERVER);
}

/** Price tier for the quote, or null for a custom quote (above GUEST_LIMITS.max). */
export function quoteTier(q: Quote): number | null {
  return tierForGuests(q.guests);
}

/** Estimated total, or null when the event is too large to price online. */
export function quoteTotal(q: Quote): number | null {
  const tier = quoteTier(q);
  if (tier === null) return null;
  return q.bars.reduce((sum, slug) => sum + (BARS.find((b) => b.slug === slug)?.prices[tier] ?? 0), 0);
}

export function quoteMessage(q: Quote): string {
  const names = q.bars.map((s) => BARS.find((b) => b.slug === s)?.name ?? s);
  const tier = quoteTier(q);
  const total = quoteTotal(q);
  if (tier === null || total === null) return STATION_BUILDER.customMessage(q.guests, names);
  return STATION_BUILDER.message(q.guests, TIERS[tier].label, names, money(total));
}
