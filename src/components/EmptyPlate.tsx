import styles from "./EmptyPlate.module.css";

/**
 * An empty plate with a fork and knife: the empty cart, the 404 and the error pages.
 * Decorative. Sets itself down once (CSS); still with reduced motion.
 */
export default function EmptyPlate({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" className={`${styles.plate} ${className ?? ""}`} aria-hidden="true">
      <g className={styles.fork}>
        <path d="M22 30 V60 M30 30 V60 M38 30 V60 M22 60 C22 70 38 70 38 60 M30 68 V130" />
      </g>
      <g className={styles.dish}>
        <ellipse cx="120" cy="80" rx="72" ry="52" className={styles.rim} />
        <ellipse cx="120" cy="80" rx="50" ry="35" className={styles.well} />
      </g>
      <g className={styles.knife}>
        <path d="M210 30 C224 44 222 80 212 86 V130 M206 30 V86" />
      </g>
    </svg>
  );
}
