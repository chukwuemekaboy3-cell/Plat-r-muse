"use client";

import { useEffect, useRef } from "react";
import { MENU_ROW as T } from "@/data/content";
import type { CartItem } from "@/context/cartStore";
import { useCart } from "@/context/CartContext";
import { flyToCart } from "@/lib/flyToCart";
import { money } from "@/lib/money";
import Ticker from "./Ticker";
import styles from "./MenuRow.module.css";

type Props = {
  /** What gets added (key, name, detail, unit price, minimum). */
  item: CartItem & { min: number };
  /** One short line under the name (size, unit, minimum). */
  line: string;
  /** Optional thumbnail (a plate with her photo, later). Also what flies to the cart. */
  thumb?: React.ReactNode;
  /** Screen-reader status after adding ("Added 1 × …"). */
  onAdded?: (text: string) => void;
};

/**
 * One menu row: name, a short line, the price, and one small quiet "+" button.
 * Once the item is in the cart, the "+" becomes a compact stepper that changes the cart line
 * directly ("−" at the minimum removes it), so the row always shows what's really in the cart.
 * Adding flies the thumbnail (or the button) to the header tray; focus moves to the stepper.
 */
export default function MenuRow({ item, line, thumb, onAdded }: Props) {
  const { lines, add, setQty, remove } = useCart();
  const qty = lines.find((l) => l.key === item.key)?.qty ?? 0;
  const thumbRef = useRef<HTMLSpanElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  // After "+" is replaced by the stepper (when the item lands), keep focus in the row.
  const focusStepper = useRef(false);
  useEffect(() => {
    if (focusStepper.current && qty > 0) {
      focusStepper.current = false;
      moreRef.current?.focus();
    }
  }, [qty]);

  function addFirst() {
    focusStepper.current = document.activeElement === addRef.current;
    onAdded?.(T.added(item.min, item.name, item.detail));
    flyToCart(thumbRef.current ?? addRef.current, item.key, () => add(item, item.min));
  }

  return (
    <li className={styles.row} data-thumb={thumb ? true : undefined}>
      {thumb && (
        <span ref={thumbRef} className={styles.thumb} aria-hidden="true">
          {thumb}
        </span>
      )}
      <div className={styles.text}>
        <h3 className={styles.name}>{item.name}</h3>
        {/* No separator dot: if the line wraps (narrow row with a stepper), the price simply
            moves to the next line instead of leaving a dangling "·". */}
        <p className={styles.line}>
          <span>{line}</span>
          <Ticker value={item.price} format={money} className={styles.price} />
        </p>
      </div>
      <div className={styles.action}>
        {qty === 0 ? (
          <button ref={addRef} type="button" className={styles.add} aria-label={`${T.add} ${item.name}`} onClick={addFirst}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        ) : (
          <div className={styles.stepper} role="group" aria-label={T.inCartOf(item.name)}>
            <button
              type="button"
              aria-label={qty <= item.min ? `${T.remove} ${item.name}` : T.fewer}
              onClick={() => (qty <= item.min ? remove(item.key) : setQty(item.key, qty - 1))}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            </button>
            <span className={styles.qn} aria-live="polite">
              {qty}
            </span>
            <button ref={moreRef} type="button" aria-label={T.more} onClick={() => setQty(item.key, qty + 1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
