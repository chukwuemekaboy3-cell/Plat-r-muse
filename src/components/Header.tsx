"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BOOKING_FORM_URL } from "@/data/site";
import { TransitionLink } from "./TransitionLink";
import CartTray from "./CartTray";
import styles from "./Header.module.css";

const NAV = [
  { href: "/stations", label: "Stations" },
  { href: "/order", label: "Order food" },
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

  // Close the mobile menu when the route changes (adjusting state during render, per React docs).
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    // Named so it stays perfectly still while the page content transitions underneath.
    <header className={`on-olive ${styles.header}`} style={{ viewTransitionName: "site-header" }}>
      {/* Terracotta hairline: sweeps during a page transition, pulses while a page is loading. */}
      <span className={styles.navLine} aria-hidden="true" />
      <div className={`wrap ${styles.nav}`}>
        <TransitionLink href="/" className={styles.logo} aria-label="Plat’r Muse home">
          <span className={styles.mono}>PM</span>
          <span className={styles.word}>PLAT’R MUSE</span>
        </TransitionLink>

        <nav className={styles.links} aria-label="Main">
          {NAV.map((n) => (
            <TransitionLink key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}>
              {n.label}
            </TransitionLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <CartTray />
          <a className={`btn sm ${styles.book}`} href={BOOKING_FORM_URL} target="_blank" rel="noopener">
            Book
          </a>
          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={styles.mobile} data-open={open} hidden={!open}>
        <nav aria-label="Mobile">
          {NAV.map((n) => (
            <TransitionLink key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </TransitionLink>
          ))}
          <a href={BOOKING_FORM_URL} target="_blank" rel="noopener">
            Book
          </a>
        </nav>
      </div>
    </header>
  );
}
