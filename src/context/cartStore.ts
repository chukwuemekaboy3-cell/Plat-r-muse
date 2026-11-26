// Cart store backed by localStorage. Kept outside React so it can be read with
// useSyncExternalStore (no hydration flash, no setState-in-effect).
// Storage key and shape match the legacy site ({k,n,d,p,q}), so existing carts carry over.

export type CartLine = {
  key: string;
  name: string;
  detail: string;
  /** Unit price in naira. */
  price: number;
  qty: number;
  /** Minimum quantity (e.g. 5 wraps, 10 proteins). */
  min: number;
};

export type CartItem = Omit<CartLine, "qty" | "min"> & { min?: number };

type Stored = { k: string; n: string; d: string; p: number; q: number; m?: number };

const KEY = "pm-cart";
const EMPTY: CartLine[] = [];
let lines: CartLine[] | null = null;
const listeners = new Set<() => void>();

function load(): CartLine[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (s): s is Stored =>
          s && typeof s.k === "string" && typeof s.n === "string" && typeof s.p === "number" && typeof s.q === "number",
      )
      .map((s) => ({ key: s.k, name: s.n, detail: s.d ?? "", price: s.p, qty: s.q, min: s.m ?? 1 }))
      .filter((l) => l.qty > 0);
  } catch {
    return [];
  }
}

function commit(next: CartLine[]) {
  lines = next;
  try {
    const stored: Stored[] = next.map((l) => ({ k: l.key, n: l.name, d: l.detail, p: l.price, q: l.qty, m: l.min }));
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {}
  listeners.forEach((l) => l());
}

export const cartStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        lines = load();
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): CartLine[] {
    if (lines === null) lines = load();
    return lines;
  },
  getServerSnapshot(): CartLine[] {
    return EMPTY;
  },
  add(item: CartItem, qty: number) {
    const cur = cartStore.getSnapshot();
    const min = item.min ?? 1;
    const q = Math.max(min, Math.floor(qty));
    const existing = cur.find((l) => l.key === item.key);
    commit(
      existing
        ? cur.map((l) => (l.key === item.key ? { ...l, qty: l.qty + q } : l))
        : [...cur, { key: item.key, name: item.name, detail: item.detail, price: item.price, qty: q, min }],
    );
  },
  setQty(key: string, qty: number) {
    commit(
      cartStore
        .getSnapshot()
        .map((l) => (l.key === key ? { ...l, qty: Math.max(l.min, Math.floor(qty)) } : l)),
    );
  },
  remove(key: string) {
    commit(cartStore.getSnapshot().filter((l) => l.key !== key));
  },
  clear() {
    commit([]);
  },
};
