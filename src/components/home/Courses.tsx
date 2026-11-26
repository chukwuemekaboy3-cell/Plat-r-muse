"use client";

import { useRef } from "react";
import { SERVICES } from "@/data/content";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import Placeholder from "../Placeholder";
import { TransitionLink } from "../TransitionLink";
import styles from "./Courses.module.css";

// Placeholder washes until real dish photos arrive (swap via Placeholder `src`).
const TONES: [string, string][] = [
  ["#3a2430", "#150d11"],
  ["#3b2c1d", "#150f0a"],
  ["#2b2a20", "#12120d"],
  ["#34252c", "#140e11"],
  ["#1f2e25", "#0e1510"],
];

/**
 * "Five ways to feast".
 * - Desktop (motion): a light pinned platter. The pin lasts under one screen of scrolling and
 *   has no snapping, so a flick or two of the wheel gets through it, in either direction.
 * - Phones: no pinning at all. A horizontal swipe row (native scroll-snap, sideways only), so
 *   vertical scrolling is never blocked.
 * - Reduced motion on desktop / no JS: a plain list.
 * A "Skip" link jumps to the next section (keyboard users, anyone in a hurry).
 */
export default function Courses() {
  const root = useRef<HTMLElement>(null);
  const n = SERVICES.items.length;

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      // Desktop only: phones keep the native swipe row (no pin, nothing trapped).
      mm.add(MQ.desktop, () => {
        el.dataset.mode = "tour";
        const q = gsap.utils.selector(el);
        const dishes = q<HTMLElement>("[data-dish]");
        const texts = q<HTMLElement>("[data-course]");
        const counter = q<HTMLElement>("[data-counter]")[0];
        const off = () => Math.min(window.innerWidth * 0.75, 760);

        gsap.set(dishes.slice(1), { x: off, rotation: 40, opacity: 0 });
        gsap.set(texts.slice(1), { autoAlpha: 0, y: 40 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 1 },
          scrollTrigger: {
            trigger: q("[data-pin]")[0],
            pin: true,
            start: "top top",
            // Was (n-1) x 0.85 screens (~3.4) with snapping: every step "caught". Now under one
            // screen for all five courses, no snap, light scrub: one or two wheel flicks.
            end: () => `+=${window.innerHeight * 0.9}`,
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const i = String(Math.round(self.progress * (n - 1)) + 1).padStart(2, "0");
              if (counter.textContent !== i) counter.textContent = i;
            },
          },
        });

        for (let i = 1; i < n; i++) {
          const at = i - 1;
          tl.to(dishes[i - 1], { x: () => -off(), rotation: -40, opacity: 0 }, at)
            .fromTo(dishes[i], { x: off, rotation: 40, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, immediateRender: false }, at)
            .to(texts[i - 1], { autoAlpha: 0, y: -40, duration: 0.45, ease: "power2.in" }, at)
            .fromTo(texts[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, at + 0.45);
        }

        return () => {
          delete el.dataset.mode;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.courses} aria-labelledby="courses-title">
      <div className={styles.pin} data-pin>
        <div className={`wrap ${styles.inner}`}>
          <header className={styles.head}>
            <div>
              <p className="kicker">{SERVICES.kicker}</p>
              <h2 id="courses-title" className={styles.title}>
                {SERVICES.title}
              </h2>
            </div>
            <TransitionLink href="#stations-teaser" className="skip-link" aria-label="Skip to the next section">
              Skip
            </TransitionLink>
          </header>

          <div className={styles.stage}>
            <div className={styles.platter} aria-hidden="true">
              <div className={styles.plate} />
              {SERVICES.items.map((s, i) => (
                <div key={s.href} className={styles.dish} data-dish>
                  <Placeholder label={s.title} colors={TONES[i % TONES.length]} sizes="(min-width: 768px) 420px, 70vw" />
                </div>
              ))}
            </div>

            <ol className={styles.list}>
              {SERVICES.items.map((s, i) => (
                <li key={s.href} className={styles.course} data-course>
                  {/* Phone swipe row only (the desktop tour uses the platter instead). */}
                  <div className={styles.cardDish} aria-hidden="true">
                    <Placeholder label={s.title} colors={TONES[i % TONES.length]} sizes="60vw" />
                  </div>
                  <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                  <h3 className={styles.name}>
                    <TransitionLink href={s.href} className={styles.link} data-cursor="Serve">
                      {s.title}
                    </TransitionLink>
                  </h3>
                  <p className={styles.text}>{s.text}</p>
                </li>
              ))}
            </ol>

            <p className={styles.counter} aria-hidden="true">
              <span data-counter>01</span> / {String(n).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
