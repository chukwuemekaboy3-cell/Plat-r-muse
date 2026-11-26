"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";
import { CART_LAND_EVENT, type CartLandDetail } from "@/lib/flyToCart";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { TransitionLink } from "./TransitionLink";
import styles from "./CartTray.module.css";

// Light tones that read on the olive header (terracotta tint, cream, sage, apricot, olive-gold).
const PIECE_TONES = ["#e3926c", "#f4efe6", "#c8c6b4", "#eab894", "#b9c29f"];
// Pyramid slots: two on the tray, one on top.
const SLOTS = [
  { left: 6, bottom: 0 },
  { left: 17, bottom: 0 },
  { left: 11.5, bottom: 8 },
];

function toneFor(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return PIECE_TONES[Math.abs(h) % PIECE_TONES.length];
}

/** Header cart as a serving tray: the last three items you added sit on it. */
export default function CartTray() {
  const { lines, count } = useCart();
  const wrap = useRef<HTMLSpanElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const pieces = lines.slice(-3);

  useEffect(() => {
    const onLand = (e: Event) => {
      if (prefersReducedMotion()) return;
      const { key } = (e as CustomEvent<CartLandDetail>).detail;
      // Wait one frame so the newly rendered piece exists.
      requestAnimationFrame(() => {
        const piece = wrap.current?.querySelector<HTMLElement>(`[data-piece="${CSS.escape(key)}"]`);
        if (piece) gsap.fromTo(piece, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "bounce.out" });
        if (wrap.current) gsap.fromTo(wrap.current, { y: 3 }, { y: 0, duration: 0.6, ease: "elastic.out(1, 0.35)" });
        if (badge.current) gsap.fromTo(badge.current, { scale: 1.5 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
      });
    };
    window.addEventListener(CART_LAND_EVENT, onLand);
    return () => window.removeEventListener(CART_LAND_EVENT, onLand);
  }, []);

  return (
    <TransitionLink
      href="/cart"
      className={`btn ghost sm ${styles.cart}`}
      data-cart-target
      aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
    >
      <span ref={wrap} className={styles.tray} aria-hidden="true">
        <span className={styles.stack}>
          {pieces.map((l, i) => (
            <i
              key={l.key}
              data-piece={l.key}
              className={styles.piece}
              style={{ left: SLOTS[i].left, bottom: SLOTS[i].bottom, background: toneFor(l.key) }}
            />
          ))}
        </span>
        <svg viewBox="0 0 34 12" className={styles.plate}>
          <path d="M2 4 H32" />
          <path d="M6 8 H28" />
          <path d="M2 4 L0.5 2 M32 4 L33.5 2" />
        </svg>
      </span>
      <span className={styles.label}>Cart</span>
      <span ref={badge} className={styles.badge}>
        {count}
      </span>
    </TransitionLink>
  );
}
