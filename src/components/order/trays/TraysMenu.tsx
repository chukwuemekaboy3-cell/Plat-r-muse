"use client";

import { useEffect, useRef, useState } from "react";
import { BOWL_SIZES, MENU, bowlScale } from "@/data/menu";
import { TRAYS_BUILDER as T } from "@/data/content";
import MenuRow from "../MenuRow";
import Ticker from "../Ticker";
import Bowl, { BowlOutline } from "./Bowl";
import styles from "./Trays.module.css";

// Heap colours by category: illustration only, until her photos arrive.
const FOOD: Record<string, string> = {
  "rice-pasta-porridge": "#d98b4e",
  "stews-sauces": "#b9502f",
  soups: "#7d8a45",
  wraps: "#dcae72",
  "proteins-sides": "#a4532f",
};
const foodFor = (slug: string) => FOOD[slug] ?? "#d98b4e";
const litres = (n: number) => `${n}L`;

/**
 * Trays & Bowls menu. Pick a category, then a bowl size: the bowl grows or shrinks (drawn to
 * scale by volume, over faint guides for the other sizes), its heap drops in fresh, and every
 * price ticks to the new size. Rows are calm (name, "5L bowl · ₦85,000", one quiet "+"); a row
 * shows its stepper once it's in the cart (MenuRow).
 *
 * Phones: the big bowl scrolls with the page and only a slim size bar sticks under the header;
 * once it's stuck, a mini bowl fades into it (an IntersectionObserver, no scroll handler).
 * ≥960px: bowl and sizes sit in a sticky column beside the menu.
 */
export default function TraysMenu() {
  const [catIndex, setCatIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [switched, setSwitched] = useState(false);
  const [status, setStatus] = useState("");
  const [stuck, setStuck] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  const cat = MENU[catIndex];
  const size = BOWL_SIZES[sizeIndex];
  const isBowl = cat.unit === "bowl";
  const food = foodFor(cat.slug);

  // The size bar counts as stuck once the big bowl has scrolled up under the header.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // Header height + its 1px hairline + 1px slack, so "stuck" flips exactly when the bar pins.
    const header = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 56) + 2;
    const io = new IntersectionObserver(
      ([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < header),
      { rootMargin: `-${header}px 0px 0px 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isBowl]);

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
          <>
            <div ref={stage} className={styles.stageBlock}>
              <div className={styles.stage} aria-hidden="true">
                {BOWL_SIZES.map((s) => (
                  <span key={s} className={styles.guide} data-on={s === size} style={{ "--g": bowlScale(s) } as React.CSSProperties}>
                    <BowlOutline />
                  </span>
                ))}
                <span className={styles.bowl}>
                  <Bowl food={food} dropKey={`${cat.slug}-${size}`} />
                </span>
                <Ticker value={parseFloat(size)} format={litres} className={styles.litres} />
              </div>
            </div>

            <div className={styles.bar} data-stuck={stuck || undefined}>
              {/* One fixed slot: the label at rest, the mini bowl once stuck (cross-fade, no reflow). */}
              <span className={styles.slot}>
                <span id="size-label" className={styles.sizeLabel}>
                  {T.sizeLabel}
                </span>
                <span className={styles.miniBowl} aria-hidden="true">
                  <Bowl food={food} />
                </span>
              </span>
              <div className={styles.seg} role="group" aria-labelledby="size-label" style={{ "--n": sizeIndex } as React.CSSProperties}>
                <span className={styles.thumb} aria-hidden="true" />
                {BOWL_SIZES.map((s, i) => (
                  <button key={s} type="button" aria-pressed={i === sizeIndex} onClick={() => setSizeIndex(i)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <p className={styles.panelNote}>{cat.note}</p>
        )}
      </div>

      <div className={styles.main}>
        {isBowl && cat.note && <p className={styles.note}>{cat.note}</p>}
        <ul key={cat.slug} className={styles.list} data-switched={switched}>
          {cat.items.map((it, i) => {
            const bowl = cat.unit === "bowl";
            const price = cat.unit === "bowl" ? cat.items[i].prices[sizeIndex] : cat.items[i].price;
            const detail = bowl ? T.bowl(size) : T.perPiece;
            return (
              <MenuRow
                key={i}
                // Same key format as the legacy cart (category-item-size), so saved carts still merge.
                item={{ key: `m${catIndex}-${i}-${bowl ? sizeIndex : 0}`, name: it.name, detail, price, min: cat.min }}
                line={bowl ? detail : T.pieceLine(cat.min)}
                onAdded={setStatus}
              />
            );
          })}
        </ul>
      </div>

      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
