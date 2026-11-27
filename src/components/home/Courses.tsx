import { SERVICES } from "@/data/content";
import Carousel from "../Carousel";
import Placeholder from "../Placeholder";
import { TransitionLink } from "../TransitionLink";
import styles from "./Courses.module.css";

// Placeholder washes until real dish photos arrive (swap via Placeholder `src`).
const TONES: [string, string][] = [
  ["#f1e1da", "#e4ccc2"],
  ["#f2e6cf", "#e6d5b7"],
  ["#e6eadb", "#d4dcc4"],
  ["#f3e3e2", "#e7cfcd"],
  ["#e3ebe5", "#cfddd3"],
];

/**
 * "Five ways to feast": the five services as a horizontal carousel of plated courses.
 * Swipe / drag / trackpad sideways (snaps to each course); vertical scrolling always passes by.
 * Each card links to its page. Courses scale up as they reach the centre (CSS, in Carousel).
 */
export default function Courses() {
  return (
    <section className={styles.courses} aria-labelledby="courses-title">
      <header className={`wrap ${styles.head}`} data-reveal>
        <p className="kicker">{SERVICES.kicker}</p>
        <h2 id="courses-title" className={styles.title}>
          {SERVICES.title}
        </h2>
      </header>

      <Carousel label={SERVICES.title} trackClassName={styles.track}>
        {SERVICES.items.map((s, i) => (
          <li key={s.href} className={`carousel-item ${styles.course}`}>
            <div className={styles.plate} aria-hidden="true">
              <div className={styles.dish}>
                <Placeholder label={s.title} colors={TONES[i % TONES.length]} sizes="(min-width: 768px) 300px, 60vw" />
              </div>
            </div>
            <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
            <h3 className={styles.name}>
              <TransitionLink href={s.href} className={styles.link}>
                {s.title}
              </TransitionLink>
            </h3>
            <p className={styles.text}>{s.text}</p>
          </li>
        ))}
      </Carousel>
    </section>
  );
}
