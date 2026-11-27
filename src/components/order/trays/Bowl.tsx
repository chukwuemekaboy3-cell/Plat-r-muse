import styles from "./Trays.module.css";

// Drawn in a 120×80 box; the bowl's foot sits on the bottom edge, so scaling from the bottom centre
// keeps every size standing on the same table line.
const BODY = "M8 40 H112 C110 61 89 74 60 74 C31 74 10 61 8 40 Z";
const MOUND = "M17 41 C20 15 100 15 103 41 Z";
const FOOT = "M46 73 H74 L71 78 H49 Z";

/** Outline only, for the faint size guides behind the big bowl. */
export function BowlOutline() {
  return (
    <svg viewBox="0 0 120 80" className={styles.outline} aria-hidden="true">
      <path d={MOUND} />
      <path d={BODY} />
    </svg>
  );
}

/**
 * A serving bowl, heaped. `food` colours the heap (by category). `dropKey`: when it changes, the
 * heap is remounted and drops in again with a little squash (CSS), as if freshly served.
 */
export default function Bowl({ food, dropKey }: { food: string; dropKey?: string }) {
  return (
    <svg viewBox="0 0 120 80" className={styles.bowlSvg} aria-hidden="true">
      <g key={dropKey} className={dropKey ? styles.heap : undefined}>
        <path d={MOUND} fill={food} />
        {/* Light on the heap, then a little garnish */}
        <path d="M34 30 C44 21 66 19 80 23" className={styles.sheen} />
        <circle cx="45" cy="29" r="3" fill="#6f7d3c" />
        <circle cx="71" cy="25" r="2.6" fill="#b8452c" />
        <circle cx="58" cy="33" r="2.2" fill="#f4efe6" />
        <circle cx="84" cy="33" r="2.4" fill="#6f7d3c" />
      </g>
      <path d={BODY} className={styles.body} />
      <path d="M13 51 C33 60 87 60 107 51" className={styles.band} />
      <path d="M8 40 C30 46 90 46 112 40" className={styles.rim} />
      <path d={FOOT} className={styles.body} />
    </svg>
  );
}
