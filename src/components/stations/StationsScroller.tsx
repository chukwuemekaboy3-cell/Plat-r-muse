"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BARS, TIERS } from "@/data/stations";
import { STATIONS_INTRO, STATION_BUILDER } from "@/data/content";
import { BOOKING_FORM_URL } from "@/data/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { Flip as FlipPlugin } from "gsap/Flip";
import { afterLoad } from "@/lib/afterLoad";
import { money } from "@/lib/money";
import { quoteStore, useQuote } from "@/lib/stationQuote";
import Carousel, { centreCarouselItem } from "../Carousel";
import Placeholder from "../Placeholder";
import { getLenis, scrollToTarget } from "../SmoothScroll";

// Flip is only needed when a bar sheet opens, so it is not part of the page's first download:
// it loads in the background once the page is idle (or on the first tap, whichever is first).
let Flip: typeof FlipPlugin | null = null;
const loadFlip = () =>
  import("gsap/Flip").then((m) => {
    gsap.registerPlugin(m.Flip);
    return (Flip = m.Flip);
  });
import styles from "./StationsScroller.module.css";

const N = BARS.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The seven bars as a horizontal carousel (never pinned): swipe, drag or trackpad sideways, with
 * a snap to each bar; vertical scrolling always passes by. Each card keeps its own colour wash
 * and scales up as it reaches the centre. Opening a bar grows its photo into a full-page menu
 * view with GSAP Flip.
 */
export default function StationsScroller() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const flipState = useRef<ReturnType<typeof FlipPlugin.getState> | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  // Arriving with /stations#bar-slug (e.g. from the home page): bring the carousel into view and
  // centre that bar.
  useGSAP(
    () => {
      const el = root.current!;
      const goToHash = () => {
        const i = BARS.findIndex((b) => `#${b.slug}` === decodeURIComponent(window.location.hash));
        if (i < 0) return;
        const panel = el.querySelectorAll<HTMLElement>("[data-panel]")[i];
        scrollToTarget(el, true);
        centreCarouselItem(panel, true);
      };
      // Two frames: after SmoothScroll's route reset.
      let raf = requestAnimationFrame(() => (raf = requestAnimationFrame(goToHash)));
      return () => cancelAnimationFrame(raf);
    },
    { scope: root },
  );

  useEffect(() => afterLoad(() => void loadFlip()), []);

  // Never waits for Flip: if it has not arrived yet (a very early tap on a slow phone), the sheet
  // opens at once with its rise-in only, and the photo morph joins in from the next open.
  const openBar = (i: number, btn: HTMLButtonElement) => {
    opener.current = btn;
    const reduced = prefersReducedMotion();
    if (!Flip && !reduced) void loadFlip().catch(() => {});
    const card = root.current?.querySelector(`[data-card-photo="${i}"]`);
    flipState.current = card && Flip && !reduced ? Flip.getState(card) : null;
    setOpen(i);
  };

  const closeBar = () => {
    const sheet = root.current?.querySelector<HTMLElement>("[data-sheet]");
    if (!sheet || prefersReducedMotion()) return setOpen(null);
    // Close when the fade ends, or after 400ms regardless (a paused animation frame must never
    // leave the sheet stuck open).
    const fallback = window.setTimeout(() => setOpen(null), 400);
    gsap.to(sheet, {
      opacity: 0,
      y: 24,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        window.clearTimeout(fallback);
        setOpen(null);
      },
    });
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
    if (!prefersReducedMotion()) {
      ctx = gsap.context(() => {
        gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
        if (st && Flip) Flip.from(st, { targets: sheet.querySelector("[data-sheet-photo]"), duration: 0.7, ease: "power3.inOut", scale: true });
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
      <Carousel label="Station bars" trackClassName={styles.track}>
          {BARS.map((b, i) => (
            <li
              key={b.slug}
              id={b.slug}
              className={`carousel-item ${styles.panel}`}
              data-panel
              aria-labelledby={`${b.slug}-name`}
              style={{ "--c1": b.colors[0], "--c2": b.colors[1] } as React.CSSProperties}
            >
              <div className={styles.photo} data-card-photo={i} data-flip-id={`bar-${b.slug}`}>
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
            </li>
          ))}
      </Carousel>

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
