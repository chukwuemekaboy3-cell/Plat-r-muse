// Static home sections (server components). Copy from src/data/content.ts.
import { FAQ, FINAL_CTA, KITCHEN, STATIONS_INTRO } from "@/data/content";
import { BARS, COMING_SOON } from "@/data/stations";
import { BOOKING_FORM_URL, INSTAGRAM_URL } from "@/data/site";
import Magnetic from "../Magnetic";
import { TransitionLink } from "../TransitionLink";
import styles from "./Sections.module.css";

export function StationsTeaser() {
  return (
    <section className={`${styles.section} ${styles.alt}`} aria-labelledby="stations-title">
      <div className="wrap">
        <p className="kicker">{STATIONS_INTRO.kicker}</p>
        <h2 id="stations-title" className={styles.h2}>
          {STATIONS_INTRO.title}
        </h2>
        <p className="lead">{STATIONS_INTRO.lead}</p>

        <ul className={styles.bars}>
          {BARS.map((b) => (
            <li key={b.slug}>
              <TransitionLink href={`/stations#${b.slug}`} className={styles.bar} data-cursor="View">
                <span className={styles.swatch} style={{ background: `linear-gradient(135deg, ${b.colors[0]}, ${b.colors[1]})` }} aria-hidden="true" />
                <span className={styles.barName}>{b.name}</span>
                <span className={styles.barDesc}>{b.description}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>

        <p className={styles.soon}>
          <span className={styles.tag}>{STATIONS_INTRO.comingSoonTag}</span>
          {COMING_SOON}
        </p>

        <p className={styles.note}>{STATIONS_INTRO.bookingNote}</p>
        <Magnetic>
          <a className="btn" href={BOOKING_FORM_URL} target="_blank" rel="noopener">
            {STATIONS_INTRO.bookCta}
          </a>
        </Magnetic>
      </div>
    </section>
  );
}

export function Kitchen() {
  return (
    <section className={styles.section} aria-labelledby="kitchen-title">
      <div className={`wrap ${styles.kitchen}`}>
        <p className="kicker">{KITCHEN.kicker}</p>
        <h2 id="kitchen-title" className={styles.h2}>
          {KITCHEN.title}
        </h2>
        <p className="lead">{KITCHEN.lead}</p>
        <Magnetic>
          <TransitionLink className="btn" href="/order">
            {KITCHEN.cta}
          </TransitionLink>
        </Magnetic>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <div className={`wrap ${styles.faqGrid}`}>
        <header>
          <p className="kicker">{FAQ.kicker}</p>
          <h2 id="faq-title" className={styles.h2}>
            {FAQ.title}
          </h2>
        </header>
        <div>
          {FAQ.items.map((f) => (
            <details key={f.q} className={styles.qa}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className={`${styles.section} ${styles.alt} ${styles.final}`} aria-labelledby="final-title">
      <div className="wrap">
        <p className="kicker">{FINAL_CTA.kicker}</p>
        <h2 id="final-title" className={styles.finalTitle}>
          {FINAL_CTA.title}
        </h2>
        <div className={styles.cta}>
          <Magnetic>
            <a className="btn" href={BOOKING_FORM_URL} target="_blank" rel="noopener">
              {FINAL_CTA.primary}
            </a>
          </Magnetic>
          <Magnetic>
            <a className="btn ghost" href={INSTAGRAM_URL} target="_blank" rel="noopener">
              {FINAL_CTA.secondary}
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
