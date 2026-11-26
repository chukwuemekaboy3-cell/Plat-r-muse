"use client";

import { gsap, prefersReducedMotion } from "./gsap";

/** Fired when an item lands on the header tray. detail.key = the cart line key. */
export const CART_LAND_EVENT = "pm:cart-land";
export type CartLandDetail = { key: string };

function land(key: string, onLand: () => void) {
  onLand();
  window.dispatchEvent(new CustomEvent<CartLandDetail>(CART_LAND_EVENT, { detail: { key } }));
}

/**
 * Flies a small round copy of `from` (usually the item's photo) onto the header tray along an arc,
 * then calls onLand (which adds it to the cart) so the count and stack change as it lands.
 * Transform + opacity only. Reduced motion / no tray: adds immediately.
 */
export function flyToCart(from: Element | null | undefined, key: string, onLand: () => void): void {
  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  if (!from || !target || prefersReducedMotion()) {
    land(key, onLand);
    return;
  }

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.max(48, Math.min(a.width, a.height, 110));

  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - size / 2}px`,
    top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    aspectRatio: "auto",
    right: "auto",
    bottom: "auto",
    margin: "0",
    borderRadius: "50%",
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: "90",
    boxShadow: "0 14px 28px rgba(38,46,28,.22)",
    willChange: "transform, opacity",
  });
  document.body.appendChild(ghost);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height * 0.35 - (a.top + a.height / 2);
  const flip = dx < 0 ? -1 : 1;

  // x and y use different eases, so the item rises first and then drops onto the tray (an arc).
  gsap
    .timeline({
      onComplete: () => {
        ghost.remove();
        land(key, onLand);
      },
    })
    .fromTo(ghost, { scale: 0.6 }, { scale: 1, duration: 0.18, ease: "back.out(2)" }, 0)
    .to(ghost, { x: dx, duration: 0.8, ease: "power1.inOut" }, 0.05)
    .to(ghost, { y: dy, duration: 0.8, ease: "back.in(1.8)" }, 0.05)
    .to(ghost, { rotation: 200 * flip, scale: 0.16, duration: 0.8, ease: "power2.in" }, 0.05)
    .to(ghost, { opacity: 0, duration: 0.1 }, 0.78);
}
