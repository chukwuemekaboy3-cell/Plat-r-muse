"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { cartStore, type CartItem, type CartLine } from "./cartStore";
import { cartTotal } from "@/lib/order";

type CartApi = {
  lines: CartLine[];
  count: number;
  total: number;
  add: (item: CartItem, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);

  const api = useMemo<CartApi>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: cartTotal(lines),
      add: cartStore.add,
      setQty: cartStore.setQty,
      remove: cartStore.remove,
      clear: cartStore.clear,
    }),
    [lines],
  );

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
