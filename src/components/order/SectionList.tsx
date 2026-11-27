import { toneFor, type LineId } from "@/data/lines";
import Placeholder from "../Placeholder";
import { TransitionLink } from "../TransitionLink";
import styles from "./Order.module.css";

type Item = { title: string; text: string; href: string };

/**
 * A line's sections as a big editorial list: each row is a plate (photo placeholder) that rolls
 * in as it scrolls into view, the section name and one line about it. Server component, no JS.
 * Any line's hub can use it; the plate washes come from that line (src/data/lines.ts).
 */
export default function SectionList({ line, items, label }: { line: LineId; items: Item[]; label: string }) {
  return (
    <nav className="wrap" aria-label={label}>
      <ul className={styles.list}>
        {items.map((item, i) => (
          <li key={item.href} data-reveal>
            <TransitionLink href={item.href} className={styles.row}>
              <span className={styles.plate} aria-hidden="true" data-reveal-roll>
                <Placeholder label={item.title} colors={toneFor(line, item.href)} compact sizes="140px" />
              </span>
              <span className={styles.num} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.name}>{item.title}</span>
              <span className={styles.text}>{item.text}</span>
              <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
            </TransitionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
