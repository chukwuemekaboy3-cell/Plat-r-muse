"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { BARS, TIERS } from "@/data/stations";
import { STATIONS_INTRO, STATION_BUILDER } from "@/data/content";
import { BOOKING_FORM_URL } from "@/data/site";
import { gsap, useGSAP, MQ, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { Flip } from "gsap/Flip";

if (typeof window !== "undefined") gsap.registerPlugin(Flip);
import { money } from "@/lib/money";
import { quoteStore, useQuote } from "@/lib/stationQuote";
import Placeholder from "../Placeholder";
import { getLenis, scrollToTarget } from "../SmoothScroll";
import { TransitionLink } from "../TransitionLink";
import styles from "./StationsScroller.module.css";

const N = BARS.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The seven bars.
 * Desktop (motion): a short pinned horizontal pan, one full-height panel per bar; the background
 * crossfades between each bar's colour wash (opacity layers). No snapping.
 * Phones: a sideways swipe row (native scroll-snap), never pinned. Reduced motion on desktop:
 * a vertical stack. A "Skip" link jumps past the section.
 * Opening a bar grows its photo into a full-page menu view with GSAP Flip.
 */
export default function StationsScroller() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<ScrollTrigger | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(MQ.desktop, () => {
        el.dataset.mode = "rail";
        const track = q<HTMLElement>("[data-track]")[0];
        const washes = q<HTMLElement>("[data-wash]");
        gsap.set(washes.slice(1), { opacity: 0 });
        const dist = () => track.scrollWidth - window.innerWidth;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: q("[data-pin]")[0],
            pin: true,
            start: "top top",
            // Was the full track width (~6 screens of scrolling) with a snap on every bar. Now a
            // short, unsnapped pin (~1 screen): a flick or two moves through all seven bars,
            // and scrolling back up never catches.
            end: () => `+=${window.innerHeight}`,
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track, { x: () => -dist(), ease: "none", duration: N - 1 }, 0);
        for (let i = 1; i < N; i++) tl.to(washes[i], { opacity: 1, ease: "none", duration: 0.6 }, i - 0.8);
        rail.current = tl.scrollTrigger ?? null;

        return () => {
          rail.current = null;
          delete el.dataset.mode;
        };
      });

      // Arriving with /stations#bar-slug (e.g. from the home page): land on that bar.
      const goToHash = () => {
        const i = BARS.findIndex((b) => `#${b.slug}` === decodeURIComponent(window.location.hash));
        if (i < 0) return;
        const st = rail.current;
        const panel = q<HTMLElement>("[data-panel]")[i];
        if (st) scrollToTarget(st.start + ((st.end - st.start) * i) / (N - 1), true);
        // Phone swipe row: bring the row into view and slide it to that bar.
        else panel.scrollIntoView({ block: "start", inline: "start" });
      };
      // Two frames: after SmoothScroll's route reset and ScrollTrigger.refresh.
      let raf = requestAnimationFrame(() => (raf = requestAnimationFrame(goToHash)));
      return () => {
        cancelAnimationFrame(raf);
        mm.revert();
      };
    },
    { scope: root },
  );

  const openBar = (i: number, btn: HTMLButtonElement) => {
    opener.current = btn;
    const card = root.current?.querySelector(`[data-card-photo="${i}"]`);
    flipState.current = card && !prefersReducedMotion() ? Flip.getState(card) : null;
    setOpen(i);
  };

  const closeBar = () => {
    const sheet = root.current?.querySelector<HTMLElement>("[data-sheet]");
    if (!sheet || prefersReducedMotion()) return setOpen(null);
    gsap.to(sheet, { opacity: 0, y: 24, duration: 0.28, ease: "power2.in", onComplete: () => setOpen(null) });
  };

  // Open: photo grows from its card into the sheet (Flip), the rest of the sheet rises in.
  // Also: lock page scroll, move focus in; on close, unlock and return focus to the opener.
  useLayoutEffect(() => {
    if (open === null) return;
    const sheet = root.current!.querySelector<HTMLElement>("[data-sheet]")!;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.classList.add("sheet-open");
    sheet.querySelector<HTMLElement>("[data-close]")?.focus({ preventScroll: true });

    const st = flipState.current;
    flipState.current = null;
    let ctx: gsap.Context | null = null;
    if (st) {
      ctx = gsap.context(() => {
        gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
        Flip.from(st, { targets: sheet.querySelector("[data-sheet-photo]"), duration: 0.7, ease: "power3.inOut", scale: true });
        gsap.fromTo(
          sheet.querySelectorAll("[data-sheet-fade]"),
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.06, delay: 0.3 },
        );
      }, sheet);
    }
    const back = opener.current;
    return () => {
      ctx?.revert();
      lenis?.start();
      document.documentElement.classList.remove("sheet-open");
      back?.focus({ preventScroll: true });
    };
  }, [open]);

  const onSheetKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeBar();
      return;
    }
    if (e.key !== "Tab") return;
    // Keep focus inside the sheet.
    const f = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <section ref={root} className={styles.scroller} aria-label="Station bars">
      <div className={styles.pin} data-pin>
        <div className={styles.washes} aria-hidden="true">
          {BARS.map((b) => (
            <span key={b.slug} data-wash className={styles.wash} style={{ "--c1": b.colors[0], "--c2": b.colors[1] } as React.CSSProperties} />
          ))}
        </div>

        <TransitionLink href="#coming-soon" className={`skip-link ${styles.skip}`} aria-label="Skip to the next section">
          Skip
        </TransitionLink>

        <div className={styles.track} data-track>
          {BARS.map((b, i) => (
            <article
              key={b.slug}
              id={b.slug}
              className={styles.panel}
              data-panel
              data-reveal
              aria-labelledby={`${b.slug}-name`}
              style={{ "--c1": b.colors[0], "--c2": b.colors[1] } as React.CSSProperties}
            >
              <div className={styles.photo} data-card-photo={i} data-flip-id={`bar-${b.slug}`} data-cursor="View">
                <Placeholder label={b.name} colors={b.colors} src={b.image} sizes="(min-width: 768px) 45vw, 92vw" />
                <button
                  type="button"
                  className={styles.photoBtn}
                  aria-label={`${STATIONS_INTRO.seeMenu}: ${b.name}`}
                  onClick={(e) => openBar(i, e.currentTarget)}
                />
              </div>
              <div className={styles.text}>
                <p className={styles.num}>
                  {pad(i + 1)} / {pad(N)}
                </p>
                <h2 id={`${b.slug}-name`} className={styles.name}>
                  {b.name}
                </h2>
                <p className={styles.desc}>{b.description}</p>
                <p className={styles.from}>
                  {TIERS[0].label} · {money(b.prices[0])}
                </p>
                <button type="button" className="btn ghost sm" aria-haspopup="dialog" onClick={(e) => openBar(i, e.currentTarget)}>
                  {STATIONS_INTRO.seeMenu}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {open !== null && <BarSheet index={open} onClose={closeBar} onKeyDown={onSheetKey} />}
    </section>
  );
}

function BarSheet({
  index,
  onClose,
  onKeyDown,
}: {
  index: number;
  onClose: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}) {
  const b = BARS[index];
  const quote = useQuote();
  const chosen = quote.bars.includes(b.slug);

  return (
    <div
      className={styles.sheet}
      data-sheet
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      onKeyDown={onKeyDown}
      style={{ "--c1": b.colors[0], "--c2": b.colors[1] } as React.CSSProperties}
    >
      <div className={styles.sheetInner} data-lenis-prevent>
        <div className={styles.sheetPhoto} data-sheet-photo data-flip-id={`bar-${b.slug}`}>
          <Placeholder label={b.name} colors={b.colors} src={b.image} sizes="(min-width: 900px) 50vw, 100vw" />
        </div>

        <div className={styles.sheetBody}>
          <button type="button" className={`btn ghost sm ${styles.close}`} data-close onClick={onClose}>
            {STATION_BUILDER.close}
          </button>
          <p className="kicker" data-sheet-fade>
            {pad(index + 1)} / {pad(N)}
          </p>
          <h2 id="sheet-title" className={styles.sheetTitle} data-sheet-fade>
            {b.name}
          </h2>
          <p className={styles.desc} data-sheet-fade>
            {b.description}
          </p>

          <h3 className={styles.sheetLabel} data-sheet-fade>
            {STATION_BUILDER.menuLabel}
          </h3>
          <ul className={styles.menu} data-sheet-fade>
            {b.menu.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>

          <h3 className={styles.sheetLabel} data-sheet-fade>
            {STATION_BUILDER.pricesLabel}
          </h3>
          <table className={styles.prices} data-sheet-fade>
            <tbody>
              {TIERS.map((t, i) => (
                <tr key={t.id}>
                  <td>{t.label}</td>
                  <td>{money(b.prices[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className={styles.sheetActions} data-sheet-fade>
            <button type="button" className={`btn ${chosen ? "ghost" : ""}`} aria-pressed={chosen} onClick={() => quoteStore.toggle(b.slug)}>
              {chosen ? STATION_BUILDER.inStation : STATION_BUILDER.addToStation}
            </button>
            <a className="btn ghost" href={BOOKING_FORM_URL} target="_blank" rel="noopener">
              {STATIONS_INTRO.bookBar}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
