"use client";

import { useState } from "react";
import { BITES, BITES_MIN_PACKS, BITES_UNIT } from "@/data/bites";
import { BITES_BUILDER as T } from "@/data/content";
import MenuRow from "../MenuRow";
import Placeholder from "../../Placeholder";
import styles from "./Bites.module.css";

// Plate washes until her photos arrive (light tints from the food line's palette).
const TONES: [string, string][] = [
  ["#e6eadb", "#d4dcc4"],
  ["#f2e6cf", "#e6d5b7"],
  ["#f1e1da", "#e4ccc2"],
  ["#e3ebe5", "#cfddd3"],
];

/**
 * Canapés, ordered in packs of 20 (the price is per pack, minimum 1, as on the legacy site).
 * The same calm row as the trays: a small plate (her photo later), the name, "Per 20 pieces ·
 * ₦12,000", one quiet "+" (adds a pack, flies the plate to the header tray), then a stepper
 * counting packs once it's in the cart. Cart keys match the legacy site ("b" + index).
 */
export default function BitesMenu() {
  const [status, setStatus] = useState("");
  return (
    <section className="wrap" aria-label={T.listLabel}>
      <ul className={styles.list}>
        {BITES.map((b, i) => (
          <MenuRow
            key={b.slug}
            item={{ key: `b${i}`, name: b.name, detail: BITES_UNIT, price: b.price, min: BITES_MIN_PACKS }}
            line={BITES_UNIT}
            thumb={<Placeholder label={b.name} src={b.image} colors={TONES[i % TONES.length]} compact sizes="56px" />}
            onAdded={setStatus}
          />
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
