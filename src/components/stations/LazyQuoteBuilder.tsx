"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useNearViewport } from "@/lib/useNearViewport";
import styles from "./QuoteBuilder.module.css";

// The builder (and its GSAP Flip code) is downloaded and started only when the visitor comes
// within about a screen of it, so it adds nothing to the page's first load.
const QuoteBuilder = dynamic(() => import("./QuoteBuilder"), {
  ssr: false,
  loading: () => <Reserve />,
});

/** Holds the builder's space (same background and borders) until it arrives, so nothing jumps. */
function Reserve() {
  return <section className={`${styles.builder} ${styles.reserve}`} aria-hidden="true" />;
}

export default function LazyQuoteBuilder() {
  const marker = useRef<HTMLDivElement>(null);
  const near = useNearViewport(marker, "100%");
  return near ? (
    <QuoteBuilder />
  ) : (
    <div ref={marker}>
      <Reserve />
    </div>
  );
}
