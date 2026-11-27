"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  /** Accessible name of the carousel (e.g. the section title). */
  label: string;
  children: React.ReactNode;
  className?: string;
  trackClassName?: string;
};

// The carousel items, the scrollLeft that centres one, and the item nearest a scroll position.
const itemsOf = (t: HTMLElement) => [...t.querySelectorAll<HTMLElement>(":scope > .carousel-item")];
const centreLeft = (t: HTMLElement, el: HTMLElement) =>
  Math.max(0, Math.min(t.scrollWidth - t.clientWidth, el.offsetLeft + el.offsetWidth / 2 - t.clientWidth / 2));
const nearest = (t: HTMLElement, left: number) => {
  let best = 0;
  let dist = Infinity;
  itemsOf(t).forEach((el, i) => {
    const d = Math.abs(centreLeft(t, el) - left);
    if (d < dist) {
      dist = d;
      best = i;
    }
  });
  return best;
};
/**
 * Where a gesture should settle: a deliberate move (>40px) always goes at least one item in its
 * direction (so wide cards never spring back), and further if it travelled further.
 */
const settleIndex = (t: HTMLElement, startLeft: number, endLeft: number) => {
  const from = nearest(t, startLeft);
  const moved = endLeft - startLeft;
  if (Math.abs(moved) <= 40) return from;
  const landed = nearest(t, endLeft);
  const last = itemsOf(t).length - 1;
  return moved > 0 ? Math.min(last, Math.max(landed, from + 1)) : Math.max(0, Math.min(landed, from - 1));
};

/**
 * Horizontal carousel that never traps the page.
 * - Phone swipe and trackpad sideways scroll: native horizontal scrolling with CSS scroll-snap
 *   (real inertia, snaps to each item, zero JS). Vertical input is never captured: the track has
 *   no vertical overflow, and Lenis is told to ignore horizontal gestures here only.
 * - Mouse: drag with a short momentum throw that settles on the nearest item.
 * - Keyboard: focus the track and use ←/→ (Home/End), or the previous/next buttons.
 * - Items scale/fade toward the centre with a CSS scroll-driven animation (see globals.css).
 * Children must be `.carousel-item` elements.
 */
export default function Carousel({ label, children, className, trackClassName }: Props) {
  const track = useRef<HTMLUListElement>(null);

  const goTo = (i: number) => {
    const t = track.current;
    if (!t) return;
    const list = itemsOf(t);
    const el = list[Math.max(0, Math.min(list.length - 1, i))];
    if (el) t.scrollTo({ left: centreLeft(t, el), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  const step = (dir: number) => {
    const t = track.current;
    if (t) goTo(nearest(t, t.scrollLeft) + dir);
  };

  // Mouse drag with momentum (touch and trackpads use native scrolling instead).
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let startX = 0;
    let startLeft = 0;
    let dragging = false;
    let pressed = false;
    let samples: { x: number; t: number }[] = [];
    let tween: gsap.core.Tween | null = null;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      pressed = true;
      dragging = false;
      startX = e.clientX;
      startLeft = t.scrollLeft;
      samples = [{ x: e.clientX, t: performance.now() }];
    };
    const onMove = (e: PointerEvent) => {
      if (!pressed) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < 6) return;
        dragging = true;
        tween?.kill();
        t.classList.add("is-dragging"); // turns snapping off while the hand is on it
        t.setPointerCapture(e.pointerId);
      }
      t.scrollLeft = startLeft - dx;
      samples.push({ x: e.clientX, t: performance.now() });
      if (samples.length > 6) samples.shift();
    };
    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      if (!dragging) return;
      // Velocity from the last ~100ms of movement, thrown on, then settled on the nearest item.
      const a = samples[0];
      const b = samples[samples.length - 1];
      const v = b && a && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0; // px per ms
      const thrown = t.scrollLeft - v * 260;
      const target = centreLeft(t, itemsOf(t)[settleIndex(t, startLeft, thrown)]);
      const settle = () => t.classList.remove("is-dragging");
      if (prefersReducedMotion()) {
        t.scrollLeft = target;
        settle();
      } else tween = gsap.to(t, { scrollLeft: target, duration: 0.7, ease: "power3.out", onComplete: settle });
      // The release after a drag must not count as a click on a card link/button.
      const swallow = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      t.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => t.removeEventListener("click", swallow, { capture: true }), 50);
    };
    const noNativeDrag = (e: DragEvent) => e.preventDefault();

    // Trackpad sideways (and Shift+wheel): the carousel follows the gesture exactly, including the
    // trackpad's own momentum, then eases onto the nearest item in the direction of travel.
    // Mostly-vertical gestures are ignored here, so the page always scrolls past.
    let wheelTimer = 0;
    let wheelStart: number | null = null; // scrollLeft when this gesture began
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      tween?.kill();
      if (wheelStart === null) wheelStart = t.scrollLeft;
      t.classList.add("is-dragging"); // snapping off while the gesture runs
      t.scrollLeft += e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        const target = centreLeft(t, itemsOf(t)[settleIndex(t, wheelStart ?? t.scrollLeft, t.scrollLeft)]);
        wheelStart = null;
        const settle = () => t.classList.remove("is-dragging");
        if (prefersReducedMotion()) {
          t.scrollLeft = target;
          settle();
        } else tween = gsap.to(t, { scrollLeft: target, duration: 0.5, ease: "power3.out", onComplete: settle });
      }, 140);
    };

    t.addEventListener("wheel", onWheel, { passive: false });
    t.addEventListener("pointerdown", onDown);
    t.addEventListener("pointermove", onMove);
    t.addEventListener("pointerup", onUp);
    t.addEventListener("pointercancel", onUp);
    t.addEventListener("dragstart", noNativeDrag);
    return () => {
      tween?.kill();
      window.clearTimeout(wheelTimer);
      t.removeEventListener("wheel", onWheel);
      t.removeEventListener("pointerdown", onDown);
      t.removeEventListener("pointermove", onMove);
      t.removeEventListener("pointerup", onUp);
      t.removeEventListener("pointercancel", onUp);
      t.removeEventListener("dragstart", noNativeDrag);
    };
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== track.current) return; // arrows inside a focused card button keep their own meaning
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(itemsOf(track.current!).length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div className={`carousel ${className ?? ""}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={track}
        className={`carousel-track ${trackClassName ?? ""}`}
        tabIndex={0}
        aria-label={`${label}: use the left and right arrow keys to move`}
        data-cursor="Drag"
        data-lenis-prevent-horizontal
        onKeyDown={onKey}
      >
        {children}
      </ul>
      <div className="carousel-controls">
        <button type="button" className="carousel-btn" aria-label="Previous" onClick={() => step(-1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3 L5 8 L10 13" />
          </svg>
        </button>
        <button type="button" className="carousel-btn" aria-label="Next" onClick={() => step(1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M6 3 L11 8 L6 13" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** Scrolls a carousel so this item is centred (used for /stations#bar deep links). */
export function centreCarouselItem(item: HTMLElement, instant = true) {
  const t = item.parentElement;
  if (t) t.scrollTo({ left: centreLeft(t, item), behavior: instant ? "auto" : "smooth" });
}
