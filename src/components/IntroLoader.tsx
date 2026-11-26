"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { introAlreadySeen, markIntroDone } from "@/lib/intro";
import styles from "./IntroLoader.module.css";

function Monogram() {
  return (
    <svg className={styles.mark} viewBox="0 0 200 200" aria-hidden="true">
      <circle className={styles.draw} cx="100" cy="100" r="86" pathLength={1} />
      <text className={styles.letters} x="100" y="100" textAnchor="middle" dominantBaseline="central">
        PM
      </text>
    </svg>
  );
}

/**
 * First visit only: the PM monogram draws itself, then splits like a curtain (~1.8s).
 * Hidden before paint on repeat visits / reduced motion by the inline head script.
 * Click or any key skips it.
 */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      if (introAlreadySeen()) {
        markIntroDone();
        return;
      }
      const el = root.current!;
      const finish = () => {
        markIntroDone();
        setGone(true);
      };

      const tl = gsap.timeline({ onComplete: finish });
      tl.fromTo(`.${styles.draw}`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" })
        .fromTo(
          `.${styles.letters}`,
          { strokeDashoffset: 300, fillOpacity: 0 },
          { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" },
          0.1,
        )
        .to(`.${styles.letters}`, { fillOpacity: 1, duration: 0.3 }, 0.85)
        .to(`.${styles.top}`, { yPercent: -100, duration: 0.65, ease: "power4.inOut" }, 1.15)
        .to(`.${styles.bottom}`, { yPercent: 100, duration: 0.65, ease: "power4.inOut" }, 1.15);

      const skip = () => tl.timeScale(5);
      el.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);
      return () => {
        el.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className={styles.root} data-intro aria-hidden="true">
      <div className={`${styles.half} ${styles.top}`}>
        <Monogram />
      </div>
      <div className={`${styles.half} ${styles.bottom}`}>
        <Monogram />
      </div>
    </div>
  );
}
