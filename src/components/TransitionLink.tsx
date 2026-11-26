"use client";

import { useCallback, useEffect } from "react";
import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import { scrollToTarget } from "./SmoothScroll";

/** Transition types read by <PageShell> and the ::view-transition CSS in globals.css. */
export const PAGE_FORWARD = "page-forward";
export const PAGE_BACK = "page-back";

type Props = Omit<React.ComponentProps<typeof Link>, "href" | "transitionTypes"> & {
  href: string;
  /** Play the transition in reverse (for "← Back" links). */
  back?: boolean;
};

/**
 * next/link tagged with a view-transition type. The browser keeps the old page on screen
 * until React has committed the new one, then animates between them on the compositor.
 */
export function TransitionLink({ href, back, onNavigate, children, ...rest }: Props) {
  return (
    <Link
      href={href}
      transitionTypes={[back ? PAGE_BACK : PAGE_FORWARD]}
      onNavigate={(e) => {
        onNavigate?.(e);
        // Same page + hash (e.g. "/#faq" while on "/"): smooth-scroll instead of navigating.
        const url = new URL(href, window.location.href);
        if (url.pathname === window.location.pathname && url.hash) {
          e.preventDefault();
          history.pushState(null, "", url.hash);
          scrollToTarget(url.hash);
        }
      }}
      {...rest}
    >
      {children}
      <PendingSignal />
    </Link>
  );
}

/** Flags <html data-nav-pending> while this link's destination is loading (drives the hairline). */
function PendingSignal() {
  const { pending } = useLinkStatus();
  useEffect(() => {
    if (!pending) return;
    const html = document.documentElement;
    html.setAttribute("data-nav-pending", "");
    return () => html.removeAttribute("data-nav-pending");
  }, [pending]);
  return null;
}

/** Programmatic navigation with the same transition (e.g. "Add to order" → /cart). */
export function usePageRouter() {
  const router = useRouter();
  return useCallback(
    (href: string, back = false) => router.push(href, { transitionTypes: [back ? PAGE_BACK : PAGE_FORWARD] }),
    [router],
  );
}
