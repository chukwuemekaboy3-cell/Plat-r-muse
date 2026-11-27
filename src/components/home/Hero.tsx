"use client";

import { Fragment, useRef } from "react";
import { HERO } from "@/data/content";
import { BOOKING_FORM_URL } from "@/data/site";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { useAfterLoad } from "@/lib/afterLoad";
import Magnetic from "../Magnetic";
import { TransitionLink } from "../TransitionLink";
import styles from "./Hero.module.css";


type QuickTo = ReturnType<typeof gsap.quickTo>;

/**
 * Letters of "remembered." lean and widen away from a pointer.
 * - Mouse: follows the real pointer (coalesced to one update per frame, only while it moves).
 * - Touch: a slow CSS wave across the letters (compositor-only, zero main-thread work, paused
 *   off screen). If the phone is actually tilted (>2° change), the letters follow the tilt.
 * Performance: the previous touch version ran a per-frame JS loop (44 tween restarts + a scroll
 * read every frame, forever), which kept mid-range phones busy at idle. That loop is gone.
 * The mode follows the input live (gsap.matchMedia), so switching mouse <-> touch never freezes it.
 */
function startNudge(chars: HTMLElement[], area: HTMLElement, word: HTMLElement): () => void {
  const set = chars.map((el) => ({
    x: gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" }) as QuickTo,
    r: gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3" }) as QuickTo,
    sx: gsap.quickTo(el, "scaleX", { duration: 0.6, ease: "power3" }) as QuickTo,
    sy: gsap.quickTo(el, "scaleY", { duration: 0.6, ease: "power3" }) as QuickTo,
  }));
  let centers: { x: number; y: number }[] = [];
  let box = { left: 0, width: 0, y: 0 };
  const measure = () => {
    centers = chars.map((c) => {
      const b = c.getBoundingClientRect();
      return { x: b.left + b.width / 2 + window.scrollX, y: b.top + b.height / 2 + window.scrollY };
    });
    const first = chars[0].getBoundingClientRect();
    const last = chars[chars.length - 1].getBoundingClientRect();
    box = { left: first.left + window.scrollX, width: last.right - first.left, y: first.top + first.height / 2 + window.scrollY };
  };
  const RADIUS = 260;
  const apply = (px: number, py: number) => {
    centers.forEach((c, i) => {
      const dx = c.x - px;
      const dy = c.y - py;
      const d = Math.hypot(dx, dy) || 1;
      const s = Math.max(0, 1 - d / RADIUS);
      const push = s * s;
      const nx = dx / d;
      set[i].x(nx * push * 18);
      set[i].r(nx * push * 10);
      set[i].sx(1 + push * 0.16);
      set[i].sy(1 - push * 0.06);
    });
  };

  measure();
  let visible = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    word.toggleAttribute("data-offscreen", !visible); // pauses the CSS wave off screen
  });
  io.observe(area);
  window.addEventListener("resize", measure, { passive: true });

  const mm = gsap.matchMedia();

  mm.add("(pointer: fine)", () => {
    // Coalesce pointer events: at most one apply() per frame, and none while the mouse is still.
    let raf = 0;
    let px = 0;
    let py = 0;
    const onMove = (e: PointerEvent) => {
      if (!visible || e.pointerType !== "mouse") return;
      px = e.pageX;
      py = e.pageY;
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), apply(px, py)));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  });

  mm.add("(pointer: coarse), (pointer: none)", () => {
    // Idle: CSS wave (see .sway in Hero.module.css). GSAP must not hold inline transforms,
    // or they'd fight the CSS animation.
    gsap.set(chars, { clearProps: "transform" });
    word.setAttribute("data-sway", "");
    // Real tilt (Android fires ~60 events/s even when still): react only to a >2° change.
    let last: number | null = null;
    let raf = 0;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || !visible) return;
      const g = Math.max(-30, Math.min(30, e.gamma));
      if (last !== null && Math.abs(g - last) < 2) return;
      last = g;
      if (word.hasAttribute("data-sway")) word.removeAttribute("data-sway"); // tilt takes over
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          apply(box.left + box.width / 2 + ((last ?? 0) / 30) * box.width * 0.6, box.y - 70);
        });
    };
    window.addEventListener("deviceorientation", onTilt, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("deviceorientation", onTilt);
      word.removeAttribute("data-sway");
    };
  });

  return () => {
    mm.revert();
    io.disconnect();
    window.removeEventListener("resize", measure);
    word.removeAttribute("data-offscreen");
    gsap.killTweensOf(chars);
  };
}

// Headline split on the server: words rise through a clip; "remembered." is split into letters
// (they also carry the nudge). The entrance is CSS, so it starts at first paint, not after JS.
const LEAD_WORDS = HERO.headlineLead.split(" ");
const EM_CHARS = [...HERO.headlineEm];
const WORD_STEP = 1; // --d units between words
const CHAR_STEP = 0.35; // --d units between letters

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useAfterLoad();

  // JavaScript only adds the interactive nudge, once the page has loaded and the CSS entrance
  // has finished.
  useGSAP(
    () => {
      if (!ready) return;
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = el.querySelector<HTMLElement>("[data-hero-title]")!;
        const word = title.querySelector<HTMLElement>("em")!;
        const chars = [...word.querySelectorAll<HTMLElement>("[data-char]")];
        const last = chars[chars.length - 1];
        let stopNudge: (() => void) | null = null;
        let started = false;
        const start = () => {
          if (started) return;
          started = true;
          title.setAttribute("data-entered", ""); // hands the letters' transform to JS / the sway
          stopNudge = startNudge(chars, el, word);
        };
        // When the last letter's rise finishes (or after a safety timeout if animations are throttled).
        const onEnd = (e: AnimationEvent) => e.target === last && start();
        last.addEventListener("animationend", onEnd);
        const safety = window.setTimeout(start, 4000);
        return () => {
          last.removeEventListener("animationend", onEnd);
          window.clearTimeout(safety);
          stopNudge?.();
          title.removeAttribute("data-entered");
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [ready] },
  );

  const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

  return (
    <section ref={root} className={styles.hero} aria-labelledby="hero-title">
      <i className={`${styles.bokeh} ${styles.b1}`} aria-hidden="true" />
      <i className={`${styles.bokeh} ${styles.b2}`} aria-hidden="true" />
      <i className={`${styles.bokeh} ${styles.b3}`} aria-hidden="true" />
      <div className={`wrap ${styles.inner}`}>
        <p className={`kicker ${styles.fade}`} style={d(0)}>
          {HERO.kicker}
        </p>
        {/* Screen readers get the sentence once; the split letters are presentational. */}
        <h1 id="hero-title" className={styles.title} data-hero-title aria-label={`${HERO.headlineLead} ${HERO.headlineEm}`}>
          <span aria-hidden="true">
            {LEAD_WORDS.map((w, i) => (
              <Fragment key={i}>
                <span className={styles.word}>
                  <span className={styles.rise} style={d(i * WORD_STEP)}>
                    {w}
                  </span>
                </span>{" "}
              </Fragment>
            ))}
            <em>
              <span className={styles.word}>
                {EM_CHARS.map((c, j) => (
                  <span
                    key={j}
                    className={`${styles.rise} ${styles.char}`}
                    data-char
                    style={{ ...d(LEAD_WORDS.length * WORD_STEP + j * CHAR_STEP), "--i": j } as React.CSSProperties}
                  >
                    {c}
                  </span>
                ))}
              </span>
            </em>
          </span>
        </h1>
        <p className={`${styles.sub} ${styles.fade}`} style={d(6)}>
          {HERO.sub}
        </p>
        <div className={`${styles.cta} ${styles.fade}`} style={d(7)}>
          <Magnetic>
            <a className="btn" href={BOOKING_FORM_URL} target="_blank" rel="noopener">
              {HERO.ctaPrimary}
            </a>
          </Magnetic>
          <Magnetic>
            <TransitionLink className="btn ghost" href="/order">
              {HERO.ctaSecondary}
            </TransitionLink>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
