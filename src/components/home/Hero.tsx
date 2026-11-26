"use client";

import { useRef } from "react";
import { HERO } from "@/data/content";
import { BOOKING_FORM_URL } from "@/data/site";
import { gsap, useGSAP, SplitText, MQ } from "@/lib/gsap";
import { whenIntroDone } from "@/lib/intro";
import Magnetic from "../Magnetic";
import { TransitionLink } from "../TransitionLink";
import styles from "./Hero.module.css";

type QuickTo = ReturnType<typeof gsap.quickTo>;

/**
 * Letters of "remembered." lean and widen away from a pointer.
 * Mouse: the real pointer. Touch: device tilt if available, else a slow idle sweep, plus a
 * wobble when you start scrolling (letters lean against the scroll, then settle).
 * The mode follows the input live (gsap.matchMedia), so switching mouse <-> touch
 * (or toggling DevTools device mode) never leaves it frozen. Only runs while the hero is on screen.
 */
function startNudge(chars: HTMLElement[], area: HTMLElement): () => void {
  const set = chars.map((el) => ({
    x: gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" }) as QuickTo,
    r: gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3" }) as QuickTo,
    sx: gsap.quickTo(el, "scaleX", { duration: 0.6, ease: "power3" }) as QuickTo,
    sy: gsap.quickTo(el, "scaleY", { duration: 0.6, ease: "power3" }) as QuickTo,
  }));
  let centers: { x: number; y: number }[] = [];
  let word = { left: 0, width: 0, y: 0 };
  const measure = () => {
    centers = chars.map((c) => {
      const b = c.getBoundingClientRect();
      return { x: b.left + b.width / 2 + window.scrollX, y: b.top + b.height / 2 + window.scrollY };
    });
    const first = chars[0].getBoundingClientRect();
    const last = chars[chars.length - 1].getBoundingClientRect();
    word = { left: first.left + window.scrollX, width: last.right - first.left, y: first.top + first.height / 2 + window.scrollY };
  };
  const RADIUS = 260;
  let lean = 0; // extra rotation from scroll velocity (touch mode)
  const apply = (px: number, py: number) => {
    centers.forEach((c, i) => {
      const dx = c.x - px;
      const dy = c.y - py;
      const d = Math.hypot(dx, dy) || 1;
      const s = Math.max(0, 1 - d / RADIUS);
      const push = s * s;
      const nx = dx / d;
      // Alternate letters lean a touch differently so a scroll wobble feels loose, not rigid.
      const wobble = lean * (i % 2 ? 0.8 : 1.15);
      set[i].x(nx * push * 18 + wobble * 0.6);
      set[i].r(nx * push * 10 + wobble);
      set[i].sx(1 + push * 0.16);
      set[i].sy(1 - push * 0.06);
    });
  };

  measure();
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(area);
  window.addEventListener("resize", measure);

  const mm = gsap.matchMedia();

  mm.add("(pointer: fine)", () => {
    const onMove = (e: PointerEvent) => visible && e.pointerType === "mouse" && apply(e.pageX, e.pageY);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  });

  mm.add("(pointer: coarse), (pointer: none)", () => {
    // Prefer device tilt (Android needs no permission); fall back to an idle sweep.
    let tilt: number | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null) tilt = Math.max(-30, Math.min(30, e.gamma));
    };
    // Scroll velocity -> lean (decays back to 0 every tick).
    let lastY = window.scrollY;
    const tick = (time: number, delta: number) => {
      const y = window.scrollY;
      const v = (y - lastY) / Math.max(delta, 1); // px per ms
      lastY = y;
      lean += (Math.max(-14, Math.min(14, -v * 9)) - lean) * 0.18;
      if (!visible) return;
      const mid = word.left + word.width / 2;
      const px = tilt !== null ? mid + (tilt / 30) * word.width * 0.6 : word.left + (0.5 + 0.5 * Math.sin(time * 0.9)) * word.width;
      apply(px, word.y - 70);
    };
    window.addEventListener("deviceorientation", onTilt);
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener("deviceorientation", onTilt);
      gsap.ticker.remove(tick);
      lean = 0;
    };
  });

  return () => {
    mm.revert();
    io.disconnect();
    window.removeEventListener("resize", measure);
    gsap.killTweensOf(chars);
  };
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, (ctx) => {
        const title = el.querySelector<HTMLElement>("[data-hero-title]")!;
        const fades = el.querySelectorAll<HTMLElement>("[data-hero-fade]");
        let split: SplitText | null = null;
        let stopNudge: (() => void) | null = null;
        let alive = true;

        // ctx.add runs the function inside the matchMedia context, so tweens created later
        // (after intro + fonts) are still reverted on unmount.
        const play = () => ctx.add(() => {
          if (!alive) return;
          split = SplitText.create(title, { type: "words,chars", wordsClass: styles.word, charsClass: styles.char });
          el.removeAttribute("data-pending");
          gsap
            .timeline()
            .fromTo(
              split.chars,
              { yPercent: 115, rotation: 6, opacity: 0 },
              { yPercent: 0, rotation: 0, opacity: 1, duration: 0.95, ease: "power4.out", stagger: 0.026 },
            )
            .fromTo(fades, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08 }, "-=0.65")
            .add(() => {
              const em = (split!.chars as HTMLElement[]).filter((c) => c.closest("em"));
              if (alive && em.length) stopNudge = startNudge(em, el);
            });
        });

        const cancel = whenIntroDone(() => {
          document.fonts.ready.then(play);
        });
        return () => {
          alive = false;
          cancel();
          stopNudge?.();
          split?.revert();
        };
      });
      mm.add(MQ.reduced, () => el.removeAttribute("data-pending"));
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.hero} data-pending aria-labelledby="hero-title">
      <i className={`${styles.bokeh} ${styles.b1}`} aria-hidden="true" />
      <i className={`${styles.bokeh} ${styles.b2}`} aria-hidden="true" />
      <i className={`${styles.bokeh} ${styles.b3}`} aria-hidden="true" />
      <div className={`wrap ${styles.inner}`}>
        <p className="kicker" data-hero-fade>
          {HERO.kicker}
        </p>
        <h1 id="hero-title" className={styles.title} data-hero-title>
          {HERO.headlineLead} <em>{HERO.headlineEm}</em>
        </h1>
        <p className={styles.sub} data-hero-fade>
          {HERO.sub}
        </p>
        <div className={styles.cta} data-hero-fade>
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
