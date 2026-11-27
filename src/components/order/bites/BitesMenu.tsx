"use client";

import { useRef, useState } from "react";
import { BITES, BITES_MIN_PACKS, BITES_PACK, BITES_UNIT, type Bite } from "@/data/bites";
import { BITES_BUILDER as T } from "@/data/content";
import { useCart } from "@/context/CartContext";
import { flyToCart } from "@/lib/flyToCart";
import { money } from "@/lib/money";
import Placeholder from "../../Placeholder";
import Ticker from "../Ticker";
import styles from "./Bites.module.css";

// Plate washes until her photos arrive (light tints from the food line's palette).
const TONES: [string, string][] = [
  ["#e6eadb", "#d4dcc4"],
  ["#f2e6cf", "#e6d5b7"],
  ["#f1e1da", "#e4ccc2"],
  ["#e3ebe5", "#cfddd3"],
];

/**
 * Canapés, ordered in packs of 20 (the price is per pack). Each card: a plate that rolls in, the
 * pack stepper with the piece count, the price ticking with it, "Add" (flies to the header tray)
 * and what's already in the cart. Cart keys match the legacy site ("b" + index).
 */
export default function BitesMenu() {
  const [status, setStatus] = useState("");
  return (
    <section className="wrap" aria-label={T.listLabel}>
      <ul className={styles.grid}>
        {BITES.map((b, i) => (
          <Card key={b.slug} bite={b} index={i} onAdded={setStatus} />
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </section>
  );
}

function Card({ bite, index, onAdded }: { bite: Bite; index: number; onAdded: (s: string) => void }) {
  const [packs, setPacks] = useState(BITES_MIN_PACKS);
  const plate = useRef<HTMLSpanElement>(null);
  const { lines, add } = useCart();
  const key = `b${index}`;
  const inCart = lines.find((l) => l.key === key)?.qty ?? 0;

  function addToCart() {
    onAdded(T.added(packs, bite.name, BITES_UNIT));
    flyToCart(plate.current, key, () =>
      add({ key, name: bite.name, detail: BITES_UNIT, price: bite.price, min: BITES_MIN_PACKS }, packs),
    );
  }

  return (
    <li className={styles.card} data-reveal>
      <span ref={plate} className={styles.plate} aria-hidden="true" data-reveal-roll>
        <Placeholder label={bite.name} src={bite.image} colors={TONES[index % TONES.length]} compact sizes="160px" />
      </span>
      <h3 className={styles.name}>{bite.name}</h3>
      <p className={styles.meta}>
        {BITES_UNIT} · {money(bite.price)}
      </p>

      <div className={styles.buy}>
        <div className={styles.qty} role="group" aria-label={T.packsOf(bite.name)}>
          <button
            type="button"
            aria-label={T.fewer}
            disabled={packs <= BITES_MIN_PACKS}
            onClick={() => setPacks((p) => Math.max(BITES_MIN_PACKS, p - 1))}
          >
            −
          </button>
          <span className={styles.qn} aria-live="polite">
            {packs}
          </span>
          <button type="button" aria-label={T.more} onClick={() => setPacks((p) => p + 1)}>
            +
          </button>
        </div>
        <Ticker value={bite.price * packs} format={money} className={styles.price} />
      </div>
      <p className={styles.pieces}>{T.pieces(packs * BITES_PACK)}</p>

      <button type="button" className={`btn sm ${styles.add}`} aria-label={`${T.add} ${bite.name}`} onClick={addToCart}>
        {T.add}
      </button>
      <p className={styles.inCart} data-on={inCart > 0}>
        {inCart > 0 ? T.inCart(inCart) : " "}
      </p>
    </li>
  );
}
