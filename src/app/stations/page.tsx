import type { Metadata } from "next";
import { STATIONS_INTRO } from "@/data/content";
import { COMING_SOON } from "@/data/stations";
import { BOOKING_FORM_URL } from "@/data/site";
import PageShell from "@/components/PageShell";
import Magnetic from "@/components/Magnetic";
import { TransitionLink } from "@/components/TransitionLink";
import StationsScroller from "@/components/stations/StationsScroller";
import LazyQuoteBuilder from "@/components/stations/LazyQuoteBuilder";
import styles from "./stations.module.css";

export const metadata: Metadata = { title: "Stations" };

export default function StationsPage() {
  return (
    <PageShell>
      <header className={`wrap ${styles.intro}`}>
        <TransitionLink href="/" back className={styles.back}>
          ← Home
        </TransitionLink>
        <div data-reveal>
          <p className="kicker">{STATIONS_INTRO.kicker}</p>
          <h1 className={styles.title}>{STATIONS_INTRO.title}</h1>
        </div>
        <p className="lead" data-reveal>
          {STATIONS_INTRO.lead}
        </p>
      </header>

      <StationsScroller />

      <section id="coming-soon" className={`wrap ${styles.after}`}>
        <p className={styles.soon} data-reveal>
          <span className={styles.tag}>{STATIONS_INTRO.comingSoonTag}</span>
          {COMING_SOON}
        </p>
      </section>

      <LazyQuoteBuilder />

      <section className={`wrap ${styles.book}`}>
        <p className="lead" data-reveal>
          {STATIONS_INTRO.bookingNote}
        </p>
        <div data-reveal>
          <Magnetic>
            <a className="btn" href={BOOKING_FORM_URL} target="_blank" rel="noopener">
              {STATIONS_INTRO.bookCta}
            </a>
          </Magnetic>
        </div>
      </section>
    </PageShell>
  );
}
