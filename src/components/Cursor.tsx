"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/useMediaQuery";
import styles from "./Cursor.module.css";

/**
 * Desktop-only custom cursor: a cream dot plus a trailing ring.
 * - [data-cursor="View"] targets: ring grows and shows the word.
 * - Buttons/links: ring shrinks and sticks to the element's centre.
 * Off on touch devices and with reduced motion.
 */
export default function Cursor() {
  const enabled = useMediaQuery(MQ.fine);
  return enabled ? <CursorInner /> : null;
}

const INTERACTIVE = "a, button, select, input, textarea, summary, label, [role='button'], [role='tab']";

function CursorInner() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const tick = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const d = dot.current!;
      const r = ring.current!;
      const f = fill.current!;
      const l = label.current!;
      const k = tick.current!;
      const html = document.documentElement;
      html.classList.add("has-cursor");

      gsap.set([d, r], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
      const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3" });
      const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3" });
      const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" });
      const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });

      // swatch: over a choosable item ([data-cursor-swatch]) — no words; the ring grows a little,
      // fills with that item's colour, and shows a small tick when it's already chosen.
      let mode: "idle" | "label" | "stick" | "swatch" = "idle";
      let stickEl: Element | null = null;
      let visible = false;
      let lastTarget: Element | null = null;

      const setMode = (next: typeof mode, text = "", swatch?: { bg: string; on: boolean }) => {
        if (next === "swatch" && swatch) {
          f.style.background = swatch.bg;
          gsap.to(k, { opacity: swatch.on ? 1 : 0, scale: swatch.on ? 1 : 0.4, duration: 0.3, ease: "back.out(2.5)", overwrite: "auto" });
        }
        if (next === mode && (next !== "label" || l.textContent === text)) return;
        mode = next;
        if (next === "label") l.textContent = text;
        if (next !== "swatch") {
          f.style.background = "";
          gsap.to(k, { opacity: 0, scale: 0.4, duration: 0.2, overwrite: "auto" });
        }
        gsap.to(r, {
          scale: next === "label" ? 2.4 : next === "stick" ? 0.5 : next === "swatch" ? 1.3 : 1,
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(f, { opacity: next === "label" || next === "swatch" ? 1 : 0, duration: 0.3, overwrite: "auto" });
        gsap.to(l, { opacity: next === "label" ? 1 : 0, duration: 0.25, overwrite: "auto" });
        gsap.to(d, {
          opacity: next === "label" || next === "swatch" ? 0 : 1,
          scale: next === "stick" ? 1.6 : 1,
          duration: 0.25,
          overwrite: "auto",
        });
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!visible) {
          visible = true;
          gsap.to(root.current, { opacity: 1, duration: 0.3 });
        }
        dx(e.clientX);
        dy(e.clientY);
        if (mode === "stick" && stickEl) {
          const b = stickEl.getBoundingClientRect();
          const cx = b.left + b.width / 2;
          const cy = b.top + b.height / 2;
          rx(cx + (e.clientX - cx) * 0.25);
          ry(cy + (e.clientY - cy) * 0.25);
        } else {
          rx(e.clientX);
          ry(e.clientY);
        }
      };

      const evaluate = (t: Element | null) => {
        if (!t?.closest) return;
        lastTarget = t;
        const swatch = t.closest<HTMLElement>("[data-cursor-swatch]");
        if (swatch) {
          stickEl = null;
          setMode("swatch", "", { bg: swatch.dataset.cursorSwatch || "", on: swatch.dataset.cursorOn === "true" });
          return;
        }
        const labelled = t.closest<HTMLElement>("[data-cursor]");
        if (labelled) {
          stickEl = null;
          setMode("label", labelled.dataset.cursor || "View");
          return;
        }
        const interactive = t.closest(INTERACTIVE);
        if (interactive) {
          stickEl = interactive;
          setMode("stick");
          return;
        }
        stickEl = null;
        setMode("idle");
      };
      const onOver = (e: PointerEvent) => evaluate(e.target as Element | null);
      // Choosing/removing changes data-cursor-on in place (no new pointerover), sometimes after a
      // delay (a removed jar rolls off first). Re-read whenever that attribute actually changes
      // on the item under the cursor.
      const chosenWatch = new MutationObserver((records) => {
        if (mode !== "swatch" || !lastTarget) return;
        const hovered = lastTarget.closest("[data-cursor-swatch]");
        if (hovered && records.some((rec) => rec.target === hovered)) evaluate(lastTarget);
      });
      chosenWatch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-cursor-on"] });

      const onLeaveWindow = () => {
        visible = false;
        gsap.to(root.current, { opacity: 0, duration: 0.3 });
      };
      const onDown = () => gsap.to(d, { scale: 0.6, duration: 0.15 });
      const onUp = () => gsap.to(d, { scale: mode === "stick" ? 1.6 : 1, duration: 0.25 });

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeaveWindow);
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      return () => {
        chosenWatch.disconnect();
        html.classList.remove("has-cursor");
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.root} aria-hidden="true">
      <div ref={ring} className={styles.ring}>
        <span ref={fill} className={styles.fill} />
        <span ref={label} className={styles.label} />
        <svg ref={tick} className={styles.tick} viewBox="0 0 16 16">
          <path d="M3.5 8.5 L6.8 11.5 L12.5 4.8" />
        </svg>
      </div>
      <div ref={dot} className={styles.dot} />
    </div>
  );
}
