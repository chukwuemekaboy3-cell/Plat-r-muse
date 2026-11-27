"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { useAfterLoad } from "@/lib/afterLoad";
import styles from "./Magnetic.module.css";

type Props = {
  children: React.ReactNode;
  /** How far the element follows the pointer (0–1). */
  strength?: number;
  className?: string;
};

/**
 * Mouse: pulls its child toward the pointer and springs back on leave.
 * Touch: a soft press — the button sinks under your finger and springs back on release.
 * Switches live with the input type. Off with reduced motion. Set up after the page has loaded.
 */
export default function Magnetic({ children, strength = 0.35, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const ready = useAfterLoad();

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.fine, () => {
        const el = ref.current!;
        const inner = el.firstElementChild as HTMLElement | null;

        const onMove = (e: PointerEvent) => {
          const b = el.getBoundingClientRect();
          const x = (e.clientX - (b.left + b.width / 2)) * strength;
          const y = (e.clientY - (b.top + b.height / 2)) * strength;
          gsap.to(el, { x, y, duration: 0.5, ease: "power3.out", overwrite: "auto" });
          if (inner) gsap.to(inner, { x: x * 0.35, y: y * 0.35, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        };
        const onLeave = () => {
          gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)", overwrite: "auto" });
          if (inner) gsap.to(inner, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)", overwrite: "auto" });
        };

        el.addEventListener("pointermove", onMove, { passive: true });
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
      mm.add(MQ.touch, () => {
        const el = ref.current!;
        const press = () => gsap.to(el, { scale: 0.93, duration: 0.12, ease: "power2.out", overwrite: "auto" });
        const release = () => gsap.to(el, { scale: 1, duration: 0.7, ease: "elastic.out(1.1, 0.35)", overwrite: "auto" });
        el.addEventListener("pointerdown", press, { passive: true });
        el.addEventListener("pointerup", release);
        el.addEventListener("pointercancel", release);
        el.addEventListener("pointerleave", release);
        return () => {
          el.removeEventListener("pointerdown", press);
          el.removeEventListener("pointerup", release);
          el.removeEventListener("pointercancel", release);
          el.removeEventListener("pointerleave", release);
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [strength, ready] },
  );

  return (
    <span ref={ref} className={`${styles.magnetic} ${className ?? ""}`}>
      {children}
    </span>
  );
}
