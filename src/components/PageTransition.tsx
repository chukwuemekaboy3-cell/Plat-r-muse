"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { titleFor } from "@/lib/routes";
import { scrollToTarget } from "./SmoothScroll";
import styles from "./PageTransition.module.css";

type Navigate = (href: string) => void;
const TransitionContext = createContext<Navigate | null>(null);

export function useTransitionRouter(): Navigate {
  const nav = useContext(TransitionContext);
  if (!nav) throw new Error("useTransitionRouter must be used inside <TransitionProvider>");
  return nav;
}

/**
 * Cream curtain that wipes in with the next page's title, swaps the route, then wipes out.
 * Back/forward navigation skips the curtain.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  const pending = useRef<string | null>(null);
  const busy = useRef(false);
  const safety = useRef<number | undefined>(undefined);

  const reveal = useCallback(() => {
    window.clearTimeout(safety.current);
    pending.current = null;
    const c = curtain.current;
    const t = title.current;
    if (!c || !t) return;
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(c, { yPercent: 100, visibility: "hidden" });
          busy.current = false;
        },
      })
      .to(t, { yPercent: -60, opacity: 0, duration: 0.3, ease: "power2.in" })
      .to(c, { yPercent: -100, duration: 0.6, ease: "power3.inOut" }, "-=0.1");
  }, []);

  const navigate = useCallback<Navigate>(
    (href) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = href;
        return;
      }
      // Same page: just scroll.
      if (url.pathname === window.location.pathname) {
        if (url.hash) {
          history.replaceState(null, "", url.hash);
          scrollToTarget(url.hash);
        } else scrollToTarget(0);
        return;
      }
      if (busy.current) return;
      if (prefersReducedMotion() || !curtain.current || !title.current) {
        router.push(href);
        return;
      }

      busy.current = true;
      pending.current = url.pathname;
      title.current.textContent = titleFor(url.pathname);
      gsap
        .timeline({
          onComplete: () => {
            router.push(href);
            // If the route never reports back (e.g. an error page), don't leave the curtain up.
            safety.current = window.setTimeout(reveal, 2500);
          },
        })
        .set(curtain.current, { visibility: "visible", yPercent: 100 })
        .set(title.current, { yPercent: 60, opacity: 0 })
        .to(curtain.current, { yPercent: 0, duration: 0.55, ease: "power3.inOut" })
        .to(title.current, { yPercent: 0, opacity: 1, duration: 0.35, ease: "power2.out" }, "-=0.15");
    },
    [router, reveal],
  );

  // Route changed: if we raised the curtain for it, lower it.
  useEffect(() => {
    if (pending.current) {
      const id = requestAnimationFrame(reveal);
      return () => cancelAnimationFrame(id);
    }
  }, [pathname, reveal]);

  useEffect(() => () => window.clearTimeout(safety.current), []);

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
      <div ref={curtain} className={styles.curtain} aria-hidden="true">
        <p ref={title} className={styles.title} />
      </div>
    </TransitionContext.Provider>
  );
}

type LinkProps = Omit<React.ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * next/link that plays the page transition. Uses Link's onNavigate, which only fires for
 * same-origin client-side navigation, so modifier-clicks, new tabs and downloads behave natively.
 */
export function TransitionLink({ href, onNavigate, ...rest }: LinkProps) {
  const navigate = useTransitionRouter();
  return (
    <Link
      href={href}
      onNavigate={(e) => {
        onNavigate?.(e);
        e.preventDefault();
        navigate(href);
      }}
      {...rest}
    />
  );
}
