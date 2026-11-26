"use client";

// Shared station selection (guest tier + chosen bars), used by the bar detail view and the
// quote builder. External store + useSyncExternalStore: no context needed, no hydration flash.
import { useSyncExternalStore } from "react";
import { BARS, TIERS } from "@/data/stations";
import { money } from "./money";
import { STATION_BUILDER } from "@/data/content";

export type Quote = { tier: number; bars: string[] };

const SERVER: Quote = { tier: 0, bars: [] };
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
  setTier(tier: number) {
    if (tier !== state.tier) emit({ ...state, tier });
  },
  toggle(slug: string) {
    emit({ ...state, bars: state.bars.includes(slug) ? state.bars.filter((s) => s !== slug) : [...state.bars, slug] });
  },
};

export function useQuote(): Quote {
  return useSyncExternalStore(quoteStore.subscribe, quoteStore.get, () => SERVER);
}

export function quoteTotal(q: Quote): number {
  return q.bars.reduce((sum, slug) => sum + (BARS.find((b) => b.slug === slug)?.prices[q.tier] ?? 0), 0);
}

export function quoteMessage(q: Quote): string {
  const names = q.bars.map((s) => BARS.find((b) => b.slug === s)?.name ?? s);
  return STATION_BUILDER.message(TIERS[q.tier].label, names, money(quoteTotal(q)));
}
