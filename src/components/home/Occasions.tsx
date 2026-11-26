"use client";

import { useRef } from "react";
import { OCCASIONS } from "@/data/content";
import { useNearViewport } from "@/lib/useNearViewport";
import { gsap, useGSAP, ScrollTrigger, MQ } from "@/lib/gsap";
import styles from "./Occasions.module.css";

/**
 * Endless line of occasions. Scrolling speeds it up and skews it with your scroll velocity,
 * then it eases back. Paused off-screen. Reduced motion: hidden (the cards below carry the content).
 */
export default function Occasions() {
  const root = useRef<HTMLElement>(null);
  const near = useNearViewport(root);

  useGSAP(
    () => {
      if (!near) return; // set up lazily, just before it scrolls into view
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        // Starts PAUSED: it only runs while the section is on screen. (Before, it ran from page
        // load because onToggle only fires on a change, so it never paused if it began off screen.)
        const loop = gsap.to(track, { xPercent: -50, duration: 32, ease: "none", repeat: -1, paused: true });
        // Start deep into the repeats so scrolling up (negative timeScale) can run backwards forever.
        loop.totalTime(loop.duration() * 500);
        const skew = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3" });
        // One reusable "settle back" timer, restarted on scroll (no new tweens/timers per event).
        let dir = 1;
        const settle = gsap.delayedCall(0.15, () => {
          gsap.to(loop, { timeScale: dir, duration: 1.2, ease: "power2.out", overwrite: true });
          skew(0);
        }).pause();

        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
          onUpdate: (self) => {
            const v = self.getVelocity();
            dir = v < 0 ? -1 : 1;
            const speed = Math.min(6, 1 + Math.abs(v) / 350);
            loop.timeScale(dir * speed);
            skew(Math.max(-10, Math.min(10, v / -250)));
            settle.restart(true);
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [near] },
  );

  const line = OCCASIONS.items.map((o) => o.title);

  return (
    <section ref={root} className={styles.occasions} aria-labelledby="occasions-title">
      <div className="wrap">
        <h2 id="occasions-title" className={styles.title} data-reveal>
          {OCCASIONS.title}
        </h2>
      </div>

      <div className={styles.marquee} aria-hidden="true">
        <div className={styles.track} data-track>
          {[0, 1].map((copy) => (
            <span key={copy} className={styles.run}>
              {line.map((t) => (
                <span key={t} className={styles.item}>
                  {t}
                  <span className={styles.sep}>✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <ul className={`wrap ${styles.grid}`}>
        {OCCASIONS.items.map((o) => (
          <li key={o.title} data-reveal>
            <h3>{o.title}</h3>
            <p>{o.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
