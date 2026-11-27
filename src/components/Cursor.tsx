"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { useAfterLoad } from "@/lib/afterLoad";
import styles from "./Cursor.module.css";

/**
 * Desktop-only custom cursor: a small dot plus a trailing ring. No words, ever.
 * Over anything you can click (links, buttons, cards, fields) the ring grows slightly; that is
 * the only state. What a thing does is always said by the thing itself, never by the cursor.
 * Off on touch devices (fine pointers only). Starts once the page has loaded (until then the
 * normal cursor shows).
 */
export default function Cursor() {
  const enabled = useMediaQuery(MQ.fine);
  const ready = useAfterLoad();
  return enabled && ready ? <CursorInner /> : null;
}

const INTERACTIVE = "a, button, select, input, textarea, summary, label, [role='button'], [role='tab']";

function CursorInner() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const d = dot.current!;
      const r = ring.current!;
      const html = document.documentElement;
      html.classList.add("has-cursor");

      gsap.set([d, r], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
      const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3" });
      const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3" });
      const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" });
      const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });

      let over = false;
      let visible = false;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!visible) {
          visible = true;
          gsap.to(root.current, { opacity: 1, duration: 0.3 });
        }
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
      };

      const onOver = (e: PointerEvent) => {
        const t = e.target as Element | null;
        const next = !!t?.closest?.(INTERACTIVE);
        if (next === over) return;
        over = next;
        gsap.to(r, { scale: over ? 1.3 : 1, duration: 0.4, ease: "power3.out", overwrite: "auto" });
      };

      const onLeaveWindow = () => {
        visible = false;
        gsap.to(root.current, { opacity: 0, duration: 0.3 });
      };
      const onDown = () => gsap.to(d, { scale: 0.6, duration: 0.15, overwrite: "auto" });
      const onUp = () => gsap.to(d, { scale: 1, duration: 0.25, overwrite: "auto" });

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      html.addEventListener("pointerleave", onLeaveWindow);
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      return () => {
        html.classList.remove("has-cursor");
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        html.removeEventListener("pointerleave", onLeaveWindow);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.root} aria-hidden="true">
      <div ref={ring} className={styles.ring} />
      <div ref={dot} className={styles.dot} />
    </div>
  );
}
