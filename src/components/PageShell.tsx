import { ViewTransition } from "react";
import RevealScope from "./RevealScope";

// Maps each navigation's transition type to a CSS view-transition-class (see globals.css).
// Untyped navigations (browser back/forward, refresh) get "none": an instant, flash-free swap.
const CLASSES = { "page-forward": "page-forward", "page-back": "page-back", default: "none" };

/**
 * Wrap every page.tsx in this. It must live in the page, not the layout:
 * layouts persist across navigations, so enter/exit would never fire there.
 * Also provides scroll reveals ([data-reveal]) for the page, on every device.
 */
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={CLASSES} exit={CLASSES} default="none">
      <RevealScope>{children}</RevealScope>
    </ViewTransition>
  );
}
