// Static home sections (server components). Copy from src/data/content.ts.
// [data-reveal] / [data-reveal-roll] are animated on scroll by RevealScope (all devices).
import { FAQ, FINAL_CTA, KITCHEN, STATIONS_INTRO } from "@/data/content";
import { BARS, COMING_SOON } from "@/data/stations";
import { BOOKING_FORM_URL, INSTAGRAM_URL } from "@/data/site";
import Magnetic from "../Magnetic";
import { TransitionLink } from "../TransitionLink";
import styles from "./Sections.module.css";

export function StationsTeaser() {
  return (
    <section id="stations-teaser" className={`${styles.section} ${styles.alt}`} aria-labelledby="stations-title">
      <div className="wrap">
        <div data-reveal>
          <p className="kicker">{STATIONS_INTRO.kicker}</p>
          <h2 id="stations-title" className={styles.h2}>
            {STATIONS_INTRO.title}
          </h2>
        </div>
        <p className="lead" data-reveal>
          {STATIONS_INTRO.lead}
        </p>

        <ul className={styles.bars}>
          {BARS.map((b) => (
            <li key={b.slug} data-reveal>
              <TransitionLink href={`/stations#${b.slug}`} className={styles.bar} data-cursor="View">
                <span
                  className={styles.swatch}
                  style={{ background: `linear-gradient(135deg, ${b.colors[0]}, ${b.colors[1]})` }}
                  aria-hidden="true"
                  data-reveal-roll
                />
                <span className={styles.barName}>{b.name}</span>
                <span className={styles.barDesc}>{b.description}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>

        <p className={styles.soon} data-reveal>
          <span className={styles.tag}>{STATIONS_INTRO.comingSoonTag}</span>
          {COMING_SOON}
        </p>

        <p className={styles.note} data-reveal>
          {STATIONS_INTRO.bookingNote}
        </p>
        <div data-reveal>
          <Magnetic>
            <a className="btn" href={BOOKING_FORM_URL} target="_blank" rel="noopener">
              {STATIONS_INTRO.bookCta}
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

export function Kitchen() {
  return (
    <section className={styles.section} aria-labelledby="kitchen-title">
      <div className={`wrap ${styles.kitchen}`}>
        <div data-reveal>
          <p className="kicker">{KITCHEN.kicker}</p>
          <h2 id="kitchen-title" className={styles.h2}>
            {KITCHEN.title}
          </h2>
        </div>
        <p className="lead" data-reveal>
          {KITCHEN.lead}
        </p>
        <div data-reveal>
          <Magnetic>
            <TransitionLink className="btn" href="/order">
              {KITCHEN.cta}
            </TransitionLink>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <div className={`wrap ${styles.faqGrid}`}>
        <header data-reveal>
          <p className="kicker">{FAQ.kicker}</p>
          <h2 id="faq-title" className={styles.h2}>
            {FAQ.title}
          </h2>
        </header>
        <div>
          {FAQ.items.map((f) => (
            <details key={f.q} className={styles.qa} data-reveal>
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
        <div data-reveal>
          <p className="kicker">{FINAL_CTA.kicker}</p>
          <h2 id="final-title" className={styles.finalTitle}>
            {FINAL_CTA.title}
          </h2>
        </div>
        <div className={styles.cta} data-reveal>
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
