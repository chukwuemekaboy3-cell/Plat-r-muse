"use client";

import { gsap, prefersReducedMotion } from "./gsap";

export const CART_BUMP_EVENT = "pm:cart-bump";

function bump() {
  window.dispatchEvent(new Event(CART_BUMP_EVENT));
}

/**
 * Flies a small copy of `from` into the header cart button along a curved path,
 * then bumps the cart count. Only transform/opacity are animated.
 */
export function flyToCart(from: Element | null | undefined): void {
  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  if (!from || !target || prefersReducedMotion()) {
    bump();
    return;
  }

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(a.width, a.height, 120);

  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - size / 2}px`,
    top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    margin: "0",
    borderRadius: "50%",
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: "90",
    willChange: "transform, opacity",
  });
  document.body.appendChild(ghost);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);

  // x and y use different eases, so the ghost travels on an arc (rises, then dives into the cart).
  const tl = gsap.timeline({
    onComplete: () => {
      ghost.remove();
      bump();
    },
  });
  tl.to(ghost, { x: dx, duration: 0.85, ease: "power1.inOut" }, 0)
    .to(ghost, { y: dy, duration: 0.85, ease: "back.in(2.2)" }, 0)
    .to(ghost, { scale: 0.18, duration: 0.85, ease: "power2.in" }, 0)
    .to(ghost, { opacity: 0, duration: 0.15 }, 0.72);
}
