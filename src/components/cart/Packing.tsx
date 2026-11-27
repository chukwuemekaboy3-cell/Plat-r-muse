import { CHECKOUT } from "@/data/content";
import styles from "./Packing.module.css";

/** When the stamp lands (ms after the tap). Checkout opens WhatsApp at this moment. */
export const PACKED_AT_MS = 950;

const SHOWN = 4;
// Where each card ends up: inside the box, below its rim (px, from the card's own start).
const fallFor = (i: number) => 236 - i * 46;

type Props = { lines: { key: string; label: string }[]; total: string };

/**
 * Idea 8, packing the order: the order's lines drop into a box one after another, the flaps fold
 * shut, the total stamps on. Timeline (CSS delays): cards 40–600ms, flaps 480–760ms, stamp
 * 700–950ms. Transform + opacity only. Not shown with reduced motion.
 */
export default function Packing({ lines, total }: Props) {
  const shown = lines.slice(0, SHOWN);
  const more = lines.length - shown.length;
  return (
    <div className={styles.overlay}>
      <div className={styles.scene} aria-hidden="true">
        <span className={styles.back} />
        <ul className={styles.cards}>
          {shown.map((l, i) => (
            <li
              key={l.key}
              className={styles.card}
              style={{ "--i": i, "--fall": `${fallFor(i)}px` } as React.CSSProperties}
            >
              {l.label}
            </li>
          ))}
          {more > 0 && (
            <li
              className={styles.card}
              style={{ "--i": shown.length, "--fall": `${fallFor(shown.length)}px` } as React.CSSProperties}
            >
              +{more}
            </li>
          )}
        </ul>
        <div className={styles.box}>
          <span className={`${styles.flap} ${styles.flapL}`} />
          <span className={`${styles.flap} ${styles.flapR}`} />
          <div className={`on-olive ${styles.front}`}>
            <span className={styles.stamp}>{total}</span>
          </div>
        </div>
      </div>
      <p className={styles.caption} role="status">
        {CHECKOUT.packing}
      </p>
    </div>
  );
}
