"use client";

import { useRef, useState } from "react";
import { BOWL_SIZES, MENU, bowlScale, type MenuCategory } from "@/data/menu";
import { TRAYS_BUILDER as T } from "@/data/content";
import type { CartItem } from "@/context/cartStore";
import { useCart } from "@/context/CartContext";
import { flyToCart } from "@/lib/flyToCart";
import { money } from "@/lib/money";
import { TransitionLink } from "../../TransitionLink";
import Ticker from "../Ticker";
import Bowl, { BowlOutline } from "./Bowl";
import styles from "./Trays.module.css";

// Heap / plate colours by category: illustration only, until her photos arrive.
const FOOD: Record<string, string> = {
  "rice-pasta-porridge": "#d98b4e",
  "stews-sauces": "#b9502f",
  soups: "#7d8a45",
  wraps: "#dcae72",
  "proteins-sides": "#a4532f",
};
const foodFor = (slug: string) => FOOD[slug] ?? "#d98b4e";
const litres = (n: number) => `${n}L`;

type AddFn = (from: Element | null, item: CartItem, qty: number) => void;

/**
 * Trays & Bowls menu. Pick a category, then a bowl size: the bowl visibly grows or shrinks (drawn
 * to scale by volume, with faint guides for the other sizes), its heap drops in fresh, and every
 * price ticks to the new size. Each row has its own quantity and adds to the cart with a flight
 * to the header tray. All motion is CSS transform/opacity (no per-frame JavaScript); reduced
 * motion shows each change at once.
 */
export default function TraysMenu() {
  const [catIndex, setCatIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [switched, setSwitched] = useState(false);
  const [status, setStatus] = useState("");
  const { add } = useCart();

  const cat = MENU[catIndex];
  const size = BOWL_SIZES[sizeIndex];
  const isBowl = cat.unit === "bowl";
  const food = foodFor(cat.slug);

  const addLine: AddFn = (from, item, qty) => {
    setStatus(T.added(qty, item.name, item.detail));
    flyToCart(from, item.key, () => add(item, qty));
  };

  return (
    <section
      className={`wrap ${styles.menu}`}
      style={{ "--bowl-s": bowlScale(size) } as React.CSSProperties}
      aria-labelledby="menu-heading"
    >
      <h2 id="menu-heading" className="sr-only">
        {cat.name}
      </h2>

      <div className={styles.chips} role="group" aria-label={T.menuLabel}>
        {MENU.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            className={styles.chip}
            aria-pressed={i === catIndex}
            onClick={() => {
              setCatIndex(i);
              setSwitched(true);
            }}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className={styles.panel}>
        {isBowl ? (
          <div className={styles.sizer}>
            <div className={styles.stage} aria-hidden="true">
              {BOWL_SIZES.map((s) => (
                <span
                  key={s}
                  className={styles.guide}
                  data-on={s === size}
                  style={{ "--g": bowlScale(s) } as React.CSSProperties}
                >
                  <BowlOutline />
                </span>
              ))}
              <span className={styles.bowl}>
                <Bowl food={food} dropKey={`${cat.slug}-${size}`} />
              </span>
              <Ticker value={parseFloat(size)} format={litres} className={styles.litres} />
            </div>

            <div className={styles.sizeCtl}>
              <p id="size-label" className={styles.sizeLabel}>
                {T.sizeLabel}
              </p>
              <div
                className={styles.seg}
                role="group"
                aria-labelledby="size-label"
                style={{ "--n": sizeIndex } as React.CSSProperties}
              >
                <span className={styles.thumb} aria-hidden="true" />
                {BOWL_SIZES.map((s, i) => (
                  <button key={s} type="button" aria-pressed={i === sizeIndex} onClick={() => setSizeIndex(i)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className={styles.panelNote}>{cat.note}</p>
        )}

        <p className={styles.status} aria-live="polite">
          {status && (
            <>
              {status}{" "}
              <TransitionLink href="/cart" className={styles.cartLink}>
                {T.viewCart}
              </TransitionLink>
            </>
          )}
        </p>
      </div>

      <div className={styles.main}>
        {isBowl && cat.note && <p className={styles.note}>{cat.note}</p>}
        <ul key={cat.slug} className={styles.list} data-switched={switched}>
          {cat.items.map((_, i) => (
            <Row key={i} cat={cat} catIndex={catIndex} itemIndex={i} sizeIndex={sizeIndex} food={food} onAdd={addLine} />
          ))}
        </ul>
      </div>
    </section>
  );
}

type RowProps = {
  cat: MenuCategory;
  catIndex: number;
  itemIndex: number;
  sizeIndex: number;
  food: string;
  onAdd: AddFn;
};

function Row({ cat, catIndex, itemIndex, sizeIndex, food, onAdd }: RowProps) {
  const [qty, setQty] = useState(cat.min);
  const mark = useRef<HTMLSpanElement>(null);

  const isBowl = cat.unit === "bowl";
  const name = cat.items[itemIndex].name;
  const unit = cat.unit === "bowl" ? cat.items[itemIndex].prices[sizeIndex] : cat.items[itemIndex].price;
  const detail = isBowl ? T.bowl(BOWL_SIZES[sizeIndex]) : T.perPiece;
  // Same key format as the legacy cart (category-item-size), so saved carts still merge.
  const key = `m${catIndex}-${itemIndex}-${isBowl ? sizeIndex : 0}`;
  const meta = isBowl ? (qty > 1 ? `${detail} · ${T.each(money(unit))}` : detail) : T.each(money(unit));

  return (
    <li className={styles.row} style={{ "--i": itemIndex } as React.CSSProperties}>
      <span ref={mark} className={styles.mark} aria-hidden="true">
        {isBowl ? (
          <span className={styles.markBowl}>
            <Bowl food={food} />
          </span>
        ) : (
          <span className={styles.piece} style={{ background: food }} />
        )}
      </span>

      <div className={styles.info}>
        <h3 className={styles.name}>{name}</h3>
        <p className={styles.meta}>{meta}</p>
      </div>

      <div className={styles.buy}>
        <div className={styles.qty} role="group" aria-label={T.quantityOf(name)}>
          <button type="button" aria-label={T.fewer} disabled={qty <= cat.min} onClick={() => setQty((q) => Math.max(cat.min, q - 1))}>
            −
          </button>
          <span className={styles.qn} aria-live="polite">
            {qty}
          </span>
          <button type="button" aria-label={T.more} onClick={() => setQty((q) => q + 1)}>
            +
          </button>
        </div>
        <Ticker value={unit * qty} format={money} className={styles.price} />
        <button
          type="button"
          className={`btn sm ${styles.add}`}
          aria-label={`${T.add} ${name}`}
          onClick={() => onAdd(mark.current, { key, name, detail, price: unit, min: cat.min }, qty)}
        >
          {T.add}
        </button>
      </div>
    </li>
  );
}
