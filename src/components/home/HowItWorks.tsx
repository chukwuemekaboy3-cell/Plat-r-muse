"use client";

import { useRef } from "react";
import { HOW } from "@/data/content";
import { useNearViewport } from "@/lib/useNearViewport";
import { gsap, useGSAP, ScrollTrigger, MQ } from "@/lib/gsap";
import styles from "./HowItWorks.module.css";

/**
 * A line draws down the steps as you scroll (scaleY of an SVG rail, transform only);
 * each step lights up as the line reaches it. Reduced motion: everything shown at once.
 */
export default function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  const near = useNearViewport(root);

  useGSAP(
    () => {
      if (!near) return; // set up lazily, just before it scrolls into view
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const el = root.current!;
        const list = el.querySelector<HTMLElement>("[data-steps]")!;
        const fill = el.querySelector<SVGElement>("[data-fill]")!;
        const steps = gsap.utils.toArray<HTMLElement>("[data-step]", el);

        el.dataset.animated = "";
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "50% 0%",
            scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 55%", scrub: 0.5 },
          },
        );
        steps.forEach((s) =>
          ScrollTrigger.create({
            trigger: s,
            start: "top 62%",
            onEnter: () => s.setAttribute("data-active", ""),
            onLeaveBack: () => s.removeAttribute("data-active"),
          }),
        );
        return () => {
          delete el.dataset.animated;
          steps.forEach((s) => s.removeAttribute("data-active"));
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [near] },
  );

  return (
    <section ref={root} id="how" className={styles.how} aria-labelledby="how-title">
      <div className={`wrap ${styles.inner}`}>
        <header data-reveal>
          <p className="kicker">{HOW.kicker}</p>
          <h2 id="how-title" className={styles.title}>
            {HOW.title}
          </h2>
        </header>

        <div className={styles.stepsWrap} data-steps>
          <svg className={styles.rail} viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true">
            <rect className={styles.track} width="2" height="100" />
            <rect className={styles.fill} data-fill width="2" height="100" />
          </svg>
          <ol className={styles.steps}>
          {HOW.steps.map((s, i) => (
            <li key={s.title} className={styles.step} data-step>
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
