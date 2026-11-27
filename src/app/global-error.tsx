"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import "./globals.css";
import { ERROR_PAGES as E } from "@/data/content";
import ErrorScreen from "@/components/ErrorScreen";

/**
 * Replaces the whole document when the root layout itself fails (e.g. a ChunkLoadError after a
 * deploy). Kept to as few dependencies as possible: no header, fonts or providers; plain links
 * (full page loads) so it works even when client navigation is what broke. Headings fall back
 * from Cormorant to Georgia here.
 */
export default function GlobalError({ error }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en-NG">
      <body>
        <title>{E.errorTitle}</title>
        <header className="on-olive" style={{ padding: "16px 0" }}>
          <div className="wrap" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.2em" }}>
            PLAT’R MUSE
          </div>
        </header>
        <main>
          <ErrorScreen kicker={E.errorKicker} title={E.errorTitle} lead={E.errorLead}>
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              {E.reload}
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load is the point here */}
            <a href="/" className="btn ghost">
              {E.home}
            </a>
          </ErrorScreen>
        </main>
      </body>
    </html>
  );
}
